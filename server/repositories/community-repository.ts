import { eq } from "drizzle-orm";
import { db } from "../db";
import { communities, type Community, type InsertCommunity } from "@shared/schema";

export class CommunityRepository {
  async create(data: InsertCommunity): Promise<Community> {
    const [community] = await db.insert(communities).values(data).returning();
    return community;
  }

  async findByName(name: string): Promise<Community | undefined> {
    const [community] = await db.select().from(communities).where(eq(communities.name, name));
    return community;
  }
}
