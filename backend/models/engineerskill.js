'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class EngineerSkill extends Model {
    static associate(models) {
      EngineerSkill.belongsTo(models.Category, {
        foreignKey: 'categoryId',
        as: 'category'
      });
      EngineerSkill.belongsTo(models.ServiceLine, {
        foreignKey: 'serviceLineId',
        as: 'serviceLine'
      });
      EngineerSkill.belongsTo(models.Vendor, {
        foreignKey: 'vendorId',
        as: 'vendor'
      });
    }
  };
  EngineerSkill.init({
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
    proficiency: {
      type: DataTypes.ENUM('No knowledge', 'Beginner', 'Hands on exp', 'SME'),
      allowNull: false
    }
  }, {
    sequelize,
    modelName: 'EngineerSkill',
  });
  return EngineerSkill;
};
