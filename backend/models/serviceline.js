'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class ServiceLine extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      ServiceLine.hasMany(models.EngineerSkill, {
        foreignKey: 'serviceLineId',
        as: 'skills'
      });
      ServiceLine.hasMany(models.EngineerCertification, {
        foreignKey: 'serviceLineId',
        as: 'certifications'
      });
    }
  };
  ServiceLine.init({
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    }
  }, {
    sequelize,
    modelName: 'ServiceLine',
  });
  return ServiceLine;
};
