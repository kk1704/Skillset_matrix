'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class EngineerCertification extends Model {
    static associate(models) {
      EngineerCertification.belongsTo(models.Category, {
        foreignKey: 'categoryId',
        as: 'category'
      });
      EngineerCertification.belongsTo(models.ServiceLine, {
        foreignKey: 'serviceLineId',
        as: 'serviceLine'
      });
      EngineerCertification.belongsTo(models.Vendor, {
        foreignKey: 'vendorId',
        as: 'vendor'
      });
    }
  };
  EngineerCertification.init({
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    categoryId: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    serviceLineId: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    vendorId: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    issueDate: {
      allowNull: false,
      type: DataTypes.DATE
    },
    expiryDate: {
      allowNull: true,
      type: DataTypes.DATE
    }
  }, {
    sequelize,
    modelName: 'EngineerCertification',
  });
  return EngineerCertification;
};
