import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Account, AccountDocument } from './entities/account.entity';

@Injectable()
export class AccountsService {
  constructor(@InjectModel(Account.name) private accountModel: Model<AccountDocument>) {}

  async create(coachId: string, platform: string, username: string, accessToken: string, refreshToken?: string): Promise<Account> {
    // Remove existing account for this platform if any
    await this.accountModel.deleteMany({
      coachId: new Types.ObjectId(coachId),
      platform,
    });

    const account = new this.accountModel({
      coachId: new Types.ObjectId(coachId),
      platform,
      username,
      accessToken,
      refreshToken,
    });
    return account.save();
  }

  async findByPlatform(coachId: string, platform: string): Promise<Account | null> {
    return this.accountModel.findOne({
      coachId: new Types.ObjectId(coachId),
      platform,
      isActive: true,
    }).exec();
  }

  async findAllByCoach(coachId: string): Promise<Account[]> {
    return this.accountModel.find({
      coachId: new Types.ObjectId(coachId),
      isActive: true,
    }).exec();
  }

  async disconnect(id: string): Promise<boolean> {
    await this.accountModel.findByIdAndUpdate(id, { isActive: false });
    return true;
  }

  async updateToken(id: string, accessToken: string, refreshToken?: string): Promise<Account> {
    return this.accountModel.findByIdAndUpdate(
      id,
      { accessToken, refreshToken, status: 'connected' },
      { new: true },
    ).exec();
  }
}
