import { Model, Document } from 'mongoose';
import { IGenericRepository } from '../interfaces/generic-repository.interface';

export class GenericRepository<T extends Document> implements IGenericRepository<T> {
    constructor(private readonly model: Model<T>) {}

    async create(item: Partial<T>): Promise<T> {
        const createdItem = new this.model(item);
        return createdItem.save();
    }

    async findAll(filter: any = {}): Promise<T[]> {
        return this.model.find(filter).exec();
    }

    async findById(id: string): Promise<T | null> {
        return this.model.findById(id).exec();
    }

    async findOne(filter: any): Promise<T | null> {
        return this.model.findOne(filter).exec();
    }

    async update(id: string, item: Partial<T>): Promise<T | null> {
        return this.model.findByIdAndUpdate(id, item, { new: true }).exec();
    }

    async delete(id: string): Promise<boolean> {
        const result = await this.model.findByIdAndDelete(id).exec();
        return !!result;
    }

    async count(filter: any = {}): Promise<number> {
        return this.model.countDocuments(filter).exec();
    }
}
