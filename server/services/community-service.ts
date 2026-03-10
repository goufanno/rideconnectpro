import type { Community, InsertCommunity } from "@shared/schema";
import { CommunityRepository } from "../repositories/community-repository";
import { hashPassword, verifyPassword } from "../password";

export class CommunityService {
  constructor(private readonly communityRepository: CommunityRepository) {}

  getCommunityByName(name: string): Promise<Community | undefined> {
    return this.communityRepository.findByName(name);
  }

  async createCommunity(data: InsertCommunity): Promise<Community> {
    const password = await hashPassword(data.password);
    return this.communityRepository.create({ ...data, password });
  }

  async verifyCommunityLogin(name: string, password: string): Promise<Community | undefined> {
    const community = await this.communityRepository.findByName(name);
    if (!community) return undefined;

    const ok = await verifyPassword(password, community.password);
    return ok ? community : undefined;
  }
}
