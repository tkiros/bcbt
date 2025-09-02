import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Box, Badge, Text, Spinner, HStack } from '@chakra-ui/react';
import { getStatus } from '../services/api';

const BotStatus: React.FC = () => {
  const { data, error, isLoading } = useQuery({
    queryKey: ['botStatus'],
    queryFn: getStatus,
    refetchInterval: 5000,
  });

  if (isLoading) {
    return (
      <HStack>
        <Spinner size="sm" />
        <Text>Loading Status...</Text>
      </HStack>
    );
  }

  if (error) {
    return (
      <Badge colorScheme="red" p={2} borderRadius="md">
        Status: Error
      </Badge>
    );
  }

  const isRunning = data?.status === 'Running';

  return (
    <Box>
      <HStack>
        <Text fontWeight="bold">Bot Status:</Text>
        <Badge colorScheme={isRunning ? 'green' : 'red'} p={2} borderRadius="md">
          {data?.status || 'Unknown'}
        </Badge>
      </HStack>
    </Box>
  );
};

export default BotStatus;
