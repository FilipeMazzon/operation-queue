export interface IGenericRepository<T> {
    create(item: Partial<T>): Promise<T>;
    findAll(filter?: any): Promise<T[]>;
    findById(id: string): Promise<T | null>;
    findOne(filter: any): Promise<T | null>;
    update(id: string, item: Partial<T>): Promise<T | null>;
    delete(id: string): Promise<boolean>;
    count(filter?: any): Promise<number>;
}
