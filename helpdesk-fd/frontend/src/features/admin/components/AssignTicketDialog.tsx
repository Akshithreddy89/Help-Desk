import React, { useState } from 'react';
import {
  Autocomplete,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  FormControl,
  TextField,
  Typography,
} from '@mui/material';
import { useToast } from '../../../context/ToastContext';
import { useAssignTicket } from '../hooks/useAdminTickets';
import { useAdminAgentOptions } from '../hooks/useAdminAgents';

export interface AssignableTicketInfo {
  id: string;
  ticket_number: string;
  subject: string;
  priority: string;
}

interface AssignTicketDialogProps {
  open: boolean;
  ticket: AssignableTicketInfo | null;
  onClose: () => void;
}

/**
 * Reusable dialog for assigning an agent to a ticket with confirmation step.
 */
const AssignTicketDialog: React.FC<AssignTicketDialogProps> = ({ open, ticket, onClose }) => {
  const [selectedAgentId, setSelectedAgentId] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);

  const { showToast } = useToast();
  const { data: agents = [] } = useAdminAgentOptions();
  const assignTicketMutation = useAssignTicket();

  const handleCloseAll = () => {
    setConfirmOpen(false);
    setSelectedAgentId('');
    onClose();
  };

  const handleConfirmAssign = async () => {
    if (!ticket || !selectedAgentId) return;
    try {
      await assignTicketMutation.mutateAsync({
        ticketId: ticket.id,
        agentId: selectedAgentId,
      });
      showToast('Ticket assigned successfully!', 'success');
      handleCloseAll();
    } catch (err: unknown) {
      const errorMessage =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to assign ticket';
      showToast(errorMessage, 'error');
      setConfirmOpen(false);
    }
  };

  const selectedAgent = agents.find((a) => a.id === selectedAgentId);

  return (
    <>
      <Dialog open={open} onClose={handleCloseAll} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 'bold' }}>Assign Ticket</DialogTitle>
        <DialogContent dividers>
          {ticket && (
            <Box>
              <Typography variant="body2" gutterBottom>
                <strong>Ticket ID:</strong> {ticket.ticket_number}
              </Typography>
              <Typography variant="body2" gutterBottom>
                <strong>Subject:</strong> {ticket.subject}
              </Typography>
              <Typography variant="body2" gutterBottom>
                <strong>Priority:</strong> {ticket.priority}
              </Typography>

              <FormControl fullWidth sx={{ mt: 3 }}>
                <Autocomplete
                  options={agents.map((a) => ({
                    id: a.id,
                    name: `${a.first_name} ${a.last_name}`,
                  }))}
                  getOptionLabel={(option) => option.name}
                  value={
                    selectedAgent
                      ? {
                          id: selectedAgent.id,
                          name: `${selectedAgent.first_name} ${selectedAgent.last_name}`,
                        }
                      : null
                  }
                  onChange={(_, newValue) => setSelectedAgentId(newValue ? newValue.id : '')}
                  renderInput={(params) => <TextField {...params} label="Assign To" />}
                  disabled={agents.length === 0}
                  slotProps={{
                    popper: {
                      placement: 'bottom-start',
                      modifiers: [{ name: 'flip', enabled: false }],
                    },
                  }}
                />
              </FormControl>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={handleCloseAll} color="inherit">
            Cancel
          </Button>
          <Button
            onClick={() => setConfirmOpen(true)}
            variant="contained"
            disabled={!selectedAgentId || assignTicketMutation.isPending}
          >
            Assign
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
        <DialogContent sx={{ minWidth: 300, textAlign: 'center', py: 4 }}>
          <DialogContentText sx={{ color: 'text.primary', fontWeight: 500 }}>
            Are you sure you want to assign this ticket to this agent?
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'center', pb: 3 }}>
          <Button onClick={() => setConfirmOpen(false)} color="inherit" sx={{ mr: 2 }}>
            Cancel
          </Button>
          <Button
            onClick={handleConfirmAssign}
            variant="contained"
            color="primary"
            disabled={assignTicketMutation.isPending}
          >
            {assignTicketMutation.isPending ? 'Assigning...' : 'OK'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default AssignTicketDialog;
