import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { getOpenPositions, getTokens } from '../services/api';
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
  Button,
} from '@chakra-ui/react';

const OpenPositionsPanel: React.FC = () => {
  const { data: positions, isLoading: isLoadingPositions } = useQuery({
    queryKey: ['openPositions'],
    queryFn: getOpenPositions,
    refetchInterval: 2000,
  });

  const { data: tokens } = useQuery({
    queryKey: ['tokens'],
    queryFn: getTokens,
    refetchInterval: 2000,
  });

  const calculatePnl = (entryPrice: number, currentPrice: number) => {
    if (!entryPrice || !currentPrice) return 0;
    return ((currentPrice - entryPrice) / entryPrice) * 100;
  };

  const formatMarketCap = (mcap: number) => {
    if (!mcap) return 'N/A';
    return `$${(mcap / 1000).toFixed(1)}k`;
  };

  return (
    <Box className="panel">
      <Heading size="md" mb={4}>Open Positions</Heading>
      {isLoadingPositions && <Spinner />}
      {!isLoadingPositions && !positions?.length && <Text>No open positions.</Text>}
      {positions?.length > 0 && (
        <Box overflowX="auto">
          <Table variant="simple" size="sm">
            <Thead>
              <Tr>
                <Th>Token</Th>
                <Th isNumeric>Entry Mcap</Th>
                <Th isNumeric>Current Mcap</Th>
                <Th isNumeric>Unrealized PnL</Th>
                <Th>Actions</Th>
              </Tr>
            </Thead>
            <Tbody>
              {positions.map((pos: any) => {
                const currentToken = tokens?.find((t: any) => t.mint === pos.token_mint);
                // The current market cap comes from the general token info poll
                const currentMcap = currentToken?.market_cap_usd;
                const pnl = calculatePnl(pos.entry_price, currentMcap);
                return (
                  <Tr key={pos.id}>
                    <Td>{pos.token_mint.substring(0, 6)}...</Td>
                    <Td isNumeric>{formatMarketCap(pos.entry_price)}</Td>
                    <Td isNumeric>{formatMarketCap(currentMcap)}</Td>
                    <Td isNumeric color={pnl >= 0 ? 'green.500' : 'red.500'}>
                      {pnl.toFixed(2)}%
                    </Td>
                    <Td>
                      <Button size="xs" colorScheme="red" onClick={() => alert('Not implemented')}>
                        Sell
                      </Button>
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

export default OpenPositionsPanel;
