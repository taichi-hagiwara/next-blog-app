import { prisma } from "@/lib/prisma";
import { NextResponse, NextRequest } from "next/server";

export const GET = async (req: NextRequest) => {
  try {
    const posts = await prisma.post.findMany({
      orderBy: {
        createdAt: "desc",
      },
      include: {
        categories: {
          select: {
            category: {
              select: { id: true, name: true },
            },
          },
        },
      },
    });
    return NextResponse.json(
      posts.map(({ categories, ...post }) => ({
        ...post,
        categories: categories.map(({ category }) => category),
      })),
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "投稿記事の一覧の取得に失敗しました" },
      { status: 500 },
    );
  }
};
