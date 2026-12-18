import React from 'react';
import { Box, Chip, Typography, type TypographyProps } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { getPriorityColor } from '../utils/ticketHelpers';

interface PriorityChipProps {
  priority: string;
  variant?: 'dot' | 'textOnly' | 'pill';
  textProps?: TypographyProps;
}

const PriorityChip: React.FC<PriorityChipProps> = ({
  priority,
  variant = 'dot',
  textProps,
}) => {
  const color = getPriorityColor(priority);

  if (variant === 'pill') {
    return (
      <Chip
        label={priority}
        size="small"
        sx={{
          bgcolor: alpha(color, 0.12),
          color: color,
          fontWeight: 600,
          fontSize: '0.73rem',
          borderRadius: 1.5,
          height: 24,
          border: 'none',
        }}
      />
    );
  }

  if (variant === 'textOnly') {
    return (
      <Typography
        variant="body2"
        sx={{ color: color, fontWeight: 600, fontSize: '0.8rem', ...textProps?.sx }}
        {...textProps}
      >
        {priority} Priority
      </Typography>
    );
  }

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: color }} />
      <Typography variant="body2" sx={{ fontWeight: 500, ...textProps?.sx }} {...textProps}>
        {priority}
      </Typography>
    </Box>
  );
};

export default PriorityChip;
