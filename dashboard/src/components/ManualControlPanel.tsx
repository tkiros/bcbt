import React from 'react';
import {
  Box,
  Heading,
  VStack,
  Button,
  FormControl,
  FormLabel,
  Input,
  HStack,
  useToast,
} from '@chakra-ui/react';

const ManualControlPanel: React.FC = () => {
  const toast = useToast();

  const handleAction = (action: string) => {
    toast({
      title: 'Action Not Implemented',
      description: `${action} functionality is not yet connected.`,
      status: 'warning',
      duration: 3000,
      isClosable: true,
    });
  };

  return (
    <Box className="panel">
      <Heading size="md" mb={4}>Manual Controls</Heading>
      <VStack spacing={4} align="stretch">
        <FormControl>
          <FormLabel>Unsubscribe from Token</FormLabel>
          <HStack>
            <Input placeholder="Enter token mint address" />
            <Button onClick={() => handleAction('Unsubscribe')}>Unsubscribe</Button>
          </HStack>
        </FormControl>

        <FormControl>
          <FormLabel>Update Bonding Curve Cap</FormLabel>
          <HStack>
            <Input placeholder="Enter new cap in USD (e.g., 80000)" />
            <Button onClick={() => handleAction('Update Cap')}>Update</Button>
          </HStack>
        </FormControl>

        <Box>
          <Button
            colorScheme="red"
            w="100%"
            onClick={() => handleAction('Emergency Sell')}
          >
            Emergency Sell All Positions
          </Button>
        </Box>
      </VStack>
    </Box>
  );
};

export default ManualControlPanel;
