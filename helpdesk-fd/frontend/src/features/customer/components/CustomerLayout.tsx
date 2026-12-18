import React from 'react';
import { Box } from '@mui/material';
import {
  AccountCircleOutlined as AccountCircleOutlinedIcon,
  ConfirmationNumberOutlined as ConfirmationNumberOutlinedIcon,
  GridViewRounded as GridViewRoundedIcon,
} from '@mui/icons-material';
import SharedLayout from '../../../components/Layout/SharedLayout';

interface CustomerLayoutProps {
  children: React.ReactNode;
  aside?: React.ReactNode;
  asideCollapsed?: boolean;
}

const CustomerLayout: React.FC<CustomerLayoutProps> = ({ children, aside, asideCollapsed }) => {
  const menuItems = [
    { title: 'Dashboard', icon: <GridViewRoundedIcon />, path: '/customer/dashboard' },
    { title: 'My Tickets', icon: <ConfirmationNumberOutlinedIcon />, path: '/customer/tickets' },
    { title: 'Profile', icon: <AccountCircleOutlinedIcon />, path: '/customer/profile' },
  ];

  return (
    <SharedLayout menuItems={menuItems} collapseIconType="help" aside={aside} asideCollapsed={asideCollapsed}>
      <Box sx={{ p: 4, height: '100%', boxSizing: 'border-box' }}>
        {children}
      </Box>
    </SharedLayout>
  );
};

export default CustomerLayout;
