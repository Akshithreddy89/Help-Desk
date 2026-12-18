"use strict";

module.exports = {
  async up(queryInterface) {
    await queryInterface.addIndex("tickets", ["created_at"], {
      name: "idx_tickets_created_at",
    });

    await queryInterface.addIndex("tickets", ["status"], {
      name: "idx_tickets_status",
    });

    await queryInterface.addIndex("tickets", ["assigned_agent_id"], {
      name: "idx_tickets_assigned_agent_id",
    });

    await queryInterface.addIndex("users", ["role", "created_at"], {
      name: "idx_users_role_created_at",
    });
  },

  async down(queryInterface) {
    await queryInterface.removeIndex("tickets", "idx_tickets_created_at");
    await queryInterface.removeIndex("tickets", "idx_tickets_status");
    await queryInterface.removeIndex("tickets", "idx_tickets_assigned_agent_id");
    await queryInterface.removeIndex("users", "idx_users_role_created_at");
  },
};
