import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { getTokens } from '../services/api';
import {
  Box,
  Heading,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Link,
  Spinner,
  Text,
  Badge,
} from '@chakra-ui/react';

const DiscoveredTokensPanel: React.FC = () => {
  const { data: tokens, error, isLoading } = useQuery({
    queryKey: ['tokens'],
    queryFn: getTokens,
    refetchInterval: 5000,
  });

  const formatMarketCap = (mcap: number) => {
    if (!mcap) return 'N/A';
    return `$${(mcap / 1000).toFixed(1)}k`;
  };

  return (
    <Box className="panel">
      <Heading size="md" mb={4}>Discovered & Tracked Tokens</Heading>
      {isLoading && <Spinner />}
      {error && <Text color="red.500">Failed to load tokens.</Text>}
      {tokens && (
        <Box overflowX="auto">
          <Table variant="simple" size="sm">
            <Thead>
              <Tr>
                <Th>Name</Th>
                <Th>Symbol</Th>
                <Th isNumeric>Risk</Th>
                <Th>Organic</Th>
                <Th>Mint</Th>
              </Tr>
            </Thead>
            <Tbody>
              {tokens.map((token: any) => (
                <Tr key={token.mint}>
                  <Td>{token.name}</Td>
                  <Td>{token.symbol}</Td>
                  <Td isNumeric>
                    <Badge colorScheme={token.risk_score > 4 ? 'red' : 'green'}>
                      {token.risk_score}
                    </Badge>
                  </Td>
                  <Td>
                    <Badge colorScheme={token.organic_score_label === 'low' ? 'orange' : 'blue'}>
                      {token.organic_score_label}
                    </Badge>
                  </Td>
                  <Td>
                    <Link href={`https://www.pump.fun/${token.mint}`} isExternal color="teal.500" fontSize="xs">
                      {token.mint.substring(0, 6)}...
                    </Link>
                  </Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
        </Box>
      )}
    </Box>
  );
};

export default DiscoveredTokensPanel;
