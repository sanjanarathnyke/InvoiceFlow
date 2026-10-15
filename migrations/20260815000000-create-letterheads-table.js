'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {

     await queryInterface.createTable("letterheads", {

      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true
      },

      companyId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        unique: true,
        references: {
          model: "companies",
          key: "id"
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE"
      },

      userId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "users",
          key: "id"
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE"
      },

      logo: {
        type: Sequelize.STRING,
        allowNull: true
      },

      bannerImage: {
        type: Sequelize.STRING,
        allowNull: true
      },

      tagline: {
        type: Sequelize.STRING,
        allowNull: true
      },

      primaryColor: {
        type: Sequelize.STRING,
        allowNull: true
      },

      secondaryColor: {
        type: Sequelize.STRING,
        allowNull: true
      },

      layout: {
        type: Sequelize.STRING,
        allowNull: true,
        defaultValue: "left"
      },

      showLogo: {
        type: Sequelize.BOOLEAN,
        allowNull: true,
        defaultValue: true
      },

      showTaxNumber: {
        type: Sequelize.BOOLEAN,
        allowNull: true,
        defaultValue: true
      },

      footerText: {
        type: Sequelize.TEXT,
        allowNull: true
      },

      termsText: {
        type: Sequelize.TEXT,
        allowNull: true
      },

      bankName: {
        type: Sequelize.STRING,
        allowNull: true
      },

      bankAccountName: {
        type: Sequelize.STRING,
        allowNull: true
      },

      bankAccountNumber: {
        type: Sequelize.STRING,
        allowNull: true
      },

      bankIBAN: {
        type: Sequelize.STRING,
        allowNull: true
      },

      bankSWIFT: {
        type: Sequelize.STRING,
        allowNull: true
      },

      showBankDetails: {
        type: Sequelize.BOOLEAN,
        allowNull: true,
        defaultValue: true
      },

      createdAt: {
        type: Sequelize.DATE,
        allowNull: false
      },

      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false
      }

    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.dropTable("letterheads");
  }
};
