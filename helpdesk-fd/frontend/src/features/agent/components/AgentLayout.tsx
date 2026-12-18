import React from 'react';
import { Chip } from '@mui/material';
import {
  CalendarMonthOutlined as CalendarMonthOutlinedIcon,
  ConfirmationNumberOutlined as ConfirmationNumberOutlinedIcon,
  GridViewRounded as GridViewRoundedIcon,
  ScheduleOutlined as ScheduleOutlinedIcon,
} from '@mui/icons-material';
import SharedLayout from '../../../components/Layout/SharedLayout';

interface AgentLayoutProps {
  children: React.ReactNode;
}

const AgentLayout: React.FC<AgentLayoutProps> = ({ children }) => {
  const menuItems = [
    { title: 'Dashboard', icon: <GridViewRoundedIcon />, path: '/agent/dashboard' },
    { title: 'My Tickets', icon: <ConfirmationNumberOutlinedIcon />, path: '/agent/my-tickets' },
    { title: 'Slots', icon: <ScheduleOutlinedIcon />, path: '/agent/slots' },
    { title: 'Calendar', icon: <CalendarMonthOutlinedIcon />, path: '/agent/calendar' },
  ];

  const agentBadge = <Chip label="PRO" size="small" sx={{ bgcolor: 'white', color: 'black', fontWeight: 'bold', height: 20, fontSize: '0.65rem' }} />;

  return (
    <SharedLayout menuItems={menuItems} headerBadge={agentBadge}>
      {children}
    </SharedLayout>
  );
};

export default AgentLayout;
