import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { QueryFilter, Model, ProjectionType, Types } from 'mongoose';
import { Question, QuestionAnswerType } from 'src/shared';
import { CreateQuestionDtoService } from './dto/create-question.dto';
import { UpdateQuestionServiceDto } from './dto/update-question.dto';
import { Question as QuestionSchema } from './schemas/question.schema';

type FilterQuestionType = QueryFilter<Question>;
type ProjectonType = ProjectionType<Question>;

const populate = { path: 'category' };

@Injectable()
export class QuestionsService {
  constructor(
    @InjectModel(QuestionSchema.name)
    private questionModel: Model<Question>,
  ) {}

  async create(createData: CreateQuestionDtoService): Promise<Question> {
    const { answers, ...rest } = createData;
    const answersWithIDs = answers.map<QuestionAnswerType>(
      ({ isCorrect, name }, index) => ({
        isCorrect,
        name,
        id: `${index}`,
      }),
    );

    const createdQuestion = new this.questionModel({
      answers: answersWithIDs,
      ...rest,
    });
    return createdQuestion.save();
  }

  findAll(filter?: FilterQuestionType): Promise<Question[]> {
    return this.questionModel.find(filter, {}, { populate }).lean().exec();
  }

  async findOne(
    filter: FilterQuestionType,
    projection?: ProjectonType,
  ): Promise<Question> {
    const foundQuestion = await this.questionModel
      .findOne(filter, projection)
      .lean()
      .exec();

    if (!foundQuestion)
      throw new NotFoundException({
        message: `Question not found`,
      });

    return foundQuestion;
  }

  async findById(id: string, projection?: ProjectonType): Promise<Question> {
    const foundQuestion = await this.questionModel
      .findById(id, projection)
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
    updateData: UpdateQuestionServiceDto,
  ): Promise<Question> {
    const { answers, ...rest } = updateData;

    const answersWithIDs = answers
      ? answers.map<QuestionAnswerType>(({ isCorrect, name }, index) => ({
          isCorrect,
          name,
          id: `${index}`,
        }))
      : undefined;

    const updatedQuestion = await this.questionModel
      .findByIdAndUpdate(
        id,
        {
          ...rest,
          ...(answersWithIDs &&
            answersWithIDs.length > 0 && { answers: answersWithIDs }),
        },
        { new: true },
      )
      .exec();

    if (!updatedQuestion)
      throw new NotFoundException({
        message: `Question not found`,
      });

    return updatedQuestion;
  }

  remove(id: string) {
    return this.questionModel.findByIdAndDelete(id);
  }

  async getRandomQuestionByCategoryId(
    categoryId: string,
  ): Promise<Question | undefined> {
    const filter = {
      category: new Types.ObjectId(categoryId),
    } as unknown as QueryFilter<Question>;
    const count = await this.questionModel.countDocuments(filter);
    const randomSkip = Math.floor(Math.random() * count);

    const randomQuestion = await this.questionModel
      .findOne(filter)
      .skip(randomSkip)
      .lean()
      .exec();

    return randomQuestion ?? undefined;
  }
}
