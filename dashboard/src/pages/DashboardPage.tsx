import React from 'react';
import { Box, Heading } from '@chakra-ui/react';

// Using inline placeholders to guarantee existence
const BotStatus = () => <Box>Bot Status: Loading...</Box>;
const DiscoveredTokensPanel = () => <Box className="panel"><Heading size="md">Discovered Tokens</Heading></Box>;
const OpenPositionsPanel = () => <Box className="panel"><Heading size="md">Open Positions</Heading></Box>;
const ExecutedTradesPanel = () => <Box className="panel"><Heading size="md">Executed Trades</Heading></Box>;
const AlertsPanel = () => <Box className="panel"><Heading size="md">Alerts & Events</Heading></Box>;
const ManualControlPanel = () => <Box className="panel"><Heading size="md">Manual Controls</Heading></Box>;


const DashboardPage: React.FC = () => {
  return (
    <Box className="dashboard" p={4}>
      <Box as="header" className="dashboard-header" display="flex" justifyContent="space-between" alignItems="center" mb={6}>
        <Heading as="h1" size="lg">Solana Trading Bot Dashboard</Heading>
        <BotStatus />
      </Box>
      <Box as="main" className="dashboard-main">
        <Box
          className="dashboard-grid"
          display="grid"
          gridTemplateColumns="repeat(auto-fit, minmax(450px, 1fr))"
          gap={6}
        >
          <DiscoveredTokensPanel />
          <OpenPositionsPanel />
          <ExecutedTradesPanel />
          <AlertsPanel />
          <ManualControlPanel />
        </Box>
      </Box>
    </Box>
  );
};

export default DashboardPage;
