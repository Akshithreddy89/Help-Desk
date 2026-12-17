import React from 'react';
import { Chip, type ChipProps } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';

interface CategoryBadgeProps extends Omit<ChipProps, 'color'> {
  category: string;
}

/**
 * Reusable pill badge for ticket categories that dynamically adapts to the active MUI primary theme.
 */
const CategoryBadge: React.FC<CategoryBadgeProps> = React.memo(
  ({ category, size = 'small', sx, ...props }) => {
    const theme = useTheme();

    return (
      <Chip
        label={category}
        size={size}
        sx={{
          bgcolor: alpha(theme.palette.primary.main, 0.92),
          color: theme.palette.primary.contrastText,
          fontWeight: 600,
          fontSize: '0.72rem',
          borderRadius: 999,
          height: 24,
          px: 0.5,
          ...sx,
        }}
        {...props}
      />
    );
  },
);

CategoryBadge.displayName = 'CategoryBadge';

export default CategoryBadge;
