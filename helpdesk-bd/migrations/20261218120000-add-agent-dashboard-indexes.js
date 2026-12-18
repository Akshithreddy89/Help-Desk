"use strict";

module.exports = {
  async up(queryInterface) {
    await queryInterface.addIndex(
      "tickets",
      ["assigned_agent_id", "status", "updated_at"],
      {
        name: "idx_tickets_agent_status_updated",
      }
    );

    await queryInterface.addIndex(
      "ticket_comments",
      ["ticket_id", "sender_id", "created_at"],
      {
        name: "idx_ticket_comments_ticket_sender_created",
      }
    );
  },

  async down(queryInterface) {
    await queryInterface.removeIndex(
      "tickets",
      "idx_tickets_agent_status_updated"
    );
    await queryInterface.removeIndex(
      "ticket_comments",
      "idx_ticket_comments_ticket_sender_created"
    );
  },
};
