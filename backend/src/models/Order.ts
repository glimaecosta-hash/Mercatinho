import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface OrderAttributes {
  id: number;
  totalInCents: number;
  createdAt?: Date;
}

type OrderCreationAttributes = Optional<OrderAttributes, 'id' | 'createdAt'>;

export class Order extends Model<OrderAttributes, OrderCreationAttributes> implements OrderAttributes {
  declare id: number;
  declare totalInCents: number;
  declare readonly createdAt: Date;
}

Order.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    totalInCents: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: { min: 1 },
    },
  },
  {
    sequelize,
    tableName: 'orders',
    timestamps: true,
    updatedAt: false,
  }
);