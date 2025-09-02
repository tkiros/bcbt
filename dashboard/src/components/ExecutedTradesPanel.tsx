import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { getTradeHistory } from '../services/api';
import {
  Box,
  Heading,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Spinner,
  Text,
  Link,
} from '@chakra-ui/react';

const ExecutedTradesPanel: React.FC = () => {
  const { data: trades, error, isLoading } = useQuery({
    queryKey: ['tradeHistory'],
    queryFn: getTradeHistory,
    refetchInterval: 30000,
  });

  const calculatePnl = (entryPrice: number, exitPrice: number) => {
    if (!entryPrice || !exitPrice) return 0;
    return ((exitPrice - entryPrice) / entryPrice) * 100;
  };

  const formatMarketCap = (mcap: number) => {
    if (!mcap) return 'N/A';
    return `$${(mcap / 1000).toFixed(1)}k`;
  };

  return (
    <Box className="panel">
      <Heading size="md" mb={4}>Trade History</Heading>
      {isLoading && <Spinner />}
      {error && <Text color="red.500">Failed to load trade history.</Text>}
      {!isLoading && !trades?.length && <Text>No trades in history.</Text>}
      {trades?.length > 0 && (
        <Box overflowX="auto">
          <Table variant="simple" size="sm">
            <Thead>
              <Tr>
                <Th>Token</Th>
                <Th isNumeric>Entry Mcap</Th>
                <Th isNumeric>Exit Mcap</Th>
                <Th isNumeric>Realized PnL</Th>
                <Th>Tx</Th>
              </Tr>
            </Thead>
            <Tbody>
              {trades.map((trade: any) => {
                const pnl = calculatePnl(trade.entry_price, trade.exit_price);
                return (
                  <Tr key={trade.id}>
                    <Td>{trade.token_mint.substring(0, 6)}...</Td>
                    <Td isNumeric>{formatMarketCap(trade.entry_price)}</Td>
                    <Td isNumeric>{formatMarketCap(trade.exit_price)}</Td>
                    <Td isNumeric color={pnl >= 0 ? 'green.500' : 'red.500'}>
                      {pnl.toFixed(2)}%
                    </Td>
                    <Td>
                      <Link href={`https://solscan.io/tx/${trade.exit_tx_hash}`} isExternal color="teal.500" fontSize="xs">
                        View
                      </Link>
                    </Td>
                  </Tr>
                );
              })}
            </Tbody>
          </Table>
        </Box>
      )}
    </Box>
  );
};

export default ExecutedTradesPanel;
