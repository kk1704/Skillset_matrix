'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Vendor extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      Vendor.hasMany(models.EngineerSkill, {
        foreignKey: 'vendorId',
        as: 'skills'
      });
      Vendor.hasMany(models.EngineerCertification, {
        foreignKey: 'vendorId',
        as: 'certifications'
      });
    }
  };
  Vendor.init({
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    }
  }, {
    sequelize,
    modelName: 'Vendor',
  });
  return Vendor;
};
