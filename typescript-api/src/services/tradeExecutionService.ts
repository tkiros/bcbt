import { Keypair, VersionedTransaction } from '@solana/web3.js';
import bs58 from 'bs58';
import axios from 'axios';

const JUPITER_API_BASE_URL = 'https://api.jup.ag/ultra/v1';
const SOL_MINT = 'So11111111111111111111111111111111111111112';
const TRADE_SIZE_SOL = 0.05;

const getSigner = (): Keypair => {
  const privateKeyStr = process.env.WALLET_PRIVATE_KEY;
  if (!privateKeyStr) {
    console.error('FATAL: WALLET_PRIVATE_KEY is not set.');
    process.exit(1);
  }
  try {
    return Keypair.fromSecretKey(bs58.decode(privateKeyStr));
  } catch (error) {
    console.error('FATAL: Failed to decode WALLET_PRIVATE_KEY.', error);
    process.exit(1);
  }
};

const signer = getSigner();

export const executeSignal = async (signal: any): Promise<string | null> => {
  const { signal_type, token_mint } = signal;
  let inputMint: string, outputMint: string, amount: number;

  if (signal_type === 'ENTRY') {
    inputMint = SOL_MINT;
    outputMint = token_mint;
    amount = Math.round(TRADE_SIZE_SOL * 1_000_000_000);
  } else {
    return null; // Exit logic not implemented yet
  }

  try {
    const orderResponse = await axios.post(`${JUPITER_API_BASE_URL}/order`, {
      inputMint, outputMint, amount, slippage: 25, userPublicKey: signer.publicKey.toBase58(),
    }, { headers: { 'Authorization': `Bearer ${process.env.JUP_API_KEY}` } });

    const { transaction, requestId } = orderResponse.data;
    const txBuffer = Buffer.from(transaction, 'base64');
    const versionedTx = VersionedTransaction.deserialize(txBuffer);
    versionedTx.sign([signer]);
    const signedTx = Buffer.from(versionedTx.serialize()).toString('base64');

    const executeResponse = await axios.post(`${JUPITER_API_BASE_URL}/execute`, {
      requestId, signedTransaction: signedTx,
    });

    return executeResponse.data.txid;
  } catch (error) {
    console.error(`Error executing trade for ${token_mint}:`, error);
    return null;
  }
};
