const { DataTypes } = require('sequelize');
const sequelize = require('../db/sequelize');
const User = require('./User');

const Account = sequelize.define(
  'Account',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'users', key: 'id' },
    },
    accountNumber: {
      type: DataTypes.STRING(30),
      allowNull: false,
      unique: true,
      defaultValue: () => 'ACC' + Date.now() + Math.floor(1000 + Math.random() * 9000),
    },
    accountType: {
      type: DataTypes.ENUM('savings', 'checking', 'loan'),
      allowNull: false,
    },
    // Use DECIMAL for money — never FLOAT
    balance: {
      type: DataTypes.DECIMAL(18, 2),
      defaultValue: 0.0,
      validate: { min: 0 },
    },
    currency: {
      type: DataTypes.STRING(3),
      defaultValue: 'USD',
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
  },
  {
    tableName: 'accounts',
    timestamps: true,
    hooks: {
      beforeCreate: (account) => {
        // Generate unique account number: ACC + timestamp + 4-digit random
        if (!account.accountNumber) {
          account.accountNumber =
            'ACC' + Date.now() + Math.floor(1000 + Math.random() * 9000);
        }
      },
    },
  }
);

// Associations
User.hasMany(Account, { foreignKey: 'userId', as: 'accounts' });
Account.belongsTo(User, { foreignKey: 'userId', as: 'user' });

module.exports = Account;
