import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateCategoryServiceDto } from './dto/create-category.dto';
import { UpdateCategoryServiceDto } from './dto/update-category.dto';
import { Category } from 'src/shared';
import { QueryFilter, Model, ProjectionType } from 'mongoose';
import { Category as CategorySchema } from './schemas/category.schema';
import { InjectModel } from '@nestjs/mongoose';

type FilterQuestionType = QueryFilter<Category>;
type ProjectonType = ProjectionType<Category>;

@Injectable()
export class CategoriesService {
  constructor(
    @InjectModel(CategorySchema.name)
    private categoryModel: Model<Category>,
  ) {}

  create(createCategoryDto: CreateCategoryServiceDto) {
    const createdCategory = new this.categoryModel(createCategoryDto);

    return createdCategory.save();
  }

  findAll(): Promise<Category[]> {
    return this.categoryModel.find().lean().exec();
  }

  async findOne(
    filter: FilterQuestionType,
    projection?: ProjectonType,
  ): Promise<Category> {
    const foundQuestion = await this.categoryModel
      .findOne(filter, projection)
      .lean()
      .exec();

    if (!foundQuestion)
      throw new NotFoundException({
        message: `Question not found`,
      });

    return foundQuestion;
  }

  async update(
    id: string,
    updateCategoryDto: UpdateCategoryServiceDto,
  ): Promise<Category> {
    const updatedCategory = await this.categoryModel
      .findByIdAndUpdate(id, updateCategoryDto, { new: true })
      .exec();

    if (!updatedCategory)
      throw new NotFoundException({
        message: `Category not found`,
      });

    return updatedCategory;
  }

  async remove(id: string): Promise<Category> {
    const removedCategory = await this.categoryModel
      .findByIdAndDelete(id)
      .exec();

    if (!removedCategory)
      throw new NotFoundException({
        message: `Category not found`,
      });

    return removedCategory;
  }

  async getRandomCategory(): Promise<Category | void> {
    const randomQuestion = await this.categoryModel.aggregate<
      Category | undefined
    >([{ $sample: { size: 1 } }]);

    if (randomQuestion.length > 0) return randomQuestion.at(0);
  }
}
