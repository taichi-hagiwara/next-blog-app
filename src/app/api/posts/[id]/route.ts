import { prisma } from "@/lib/prisma";
import { NextResponse, type NextRequest } from "next/server";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export const GET = async (_request: NextRequest, context: RouteContext) => {
  try {
    const { id } = await context.params;
    const post = await prisma.post.findUnique({
      where: { id },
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

    if (!post) {
      return NextResponse.json(
        { error: `id="${id}"の投稿記事は見つかりませんでした` },
        { status: 404 },
      );
    }

    const { categories, ...postData } = post;
    return NextResponse.json({
      ...postData,
      categories: categories.map(({ category }) => category),
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "投稿記事の取得に失敗しました" },
      { status: 500 },
    );
  }
};
