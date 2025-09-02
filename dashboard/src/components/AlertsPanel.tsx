import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { getEvents } from '../services/api';
import {
  Box,
  Heading,
  VStack,
  Text,
  Spinner,
  Code,
  HStack,
  Circle,
} from '@chakra-ui/react';

const AlertsPanel: React.FC = () => {
  const { data: events, error, isLoading } = useQuery({
    queryKey: ['events'],
    queryFn: getEvents,
    refetchInterval: 2000,
  });

  const getSignalColor = (signalType: string) => {
    if (signalType.includes('ENTRY')) return 'green.500';
    if (signalType.includes('EXIT')) return 'orange.500';
    if (signalType.includes('STOP')) return 'red.500';
    return 'gray.500';
  };

  return (
    <Box className="panel">
      <Heading size="md" mb={4}>Recent Events & Signals</Heading>
      {isLoading && <Spinner />}
      {error && <Text color="red.500">Failed to load events.</Text>}
      {!isLoading && !events?.length && <Text>No recent events.</Text>}
      {events?.length > 0 && (
        <VStack align="stretch" spacing={2}>
          {events.map((event: any) => (
            <HStack key={event.id} p={2} borderRadius="md" bg="gray.50">
              <Circle size="10px" bg={getSignalColor(event.signal_type)} />
              <Code fontSize="xs">{new Date(event.created_at).toLocaleTimeString()}</Code>
              <Text fontSize="sm" isTruncated>
                {event.signal_type}: {event.reason} for {event.token_mint.substring(0, 6)}...
              </Text>
            </HStack>
          ))}
        </VStack>
      )}
    </Box>
  );
};

export default AlertsPanel;
