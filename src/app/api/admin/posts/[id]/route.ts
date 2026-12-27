import { prisma } from "@/lib/prisma";
import { NextResponse, NextRequest } from "next/server";
import type { Post } from "@/generated/prisma/client";

type RouteParams = { params: Promise<{ id: string; }>; };

export const GET = async (req: NextRequest , route: RouteParams) => {
  try {
    const { id } = await route.params;
     const  post = await prisma.post.findUnique({
      where: { id },
      select: {
        "id": true,
        "title": true,
        "content": true,
        "coverImageURL": true,
        "createdAt": true,
        "updatedAt": true,
        "categories": {
            "select": {
                "category": {
                    "select": {
                        "id": true,
                        "name": true
                    }
                }
            }
        },
      }
    });
    if (!post) {
      return NextResponse.json(
        { error: `id="${id}"の投稿記事は見つかりませんでした` },
        { status: 404 }, // 404: Not Found
      );
    }
    return NextResponse.json(post);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "投稿記事の一覧の取得に失敗しました" },
      { status: 500 },
    );
  }
};

export const DELETE = async (req: NextRequest, routeParams: RouteParams) => {
  try {
    const { id } = await routeParams.params;
    const post: Post = await prisma.post.delete({ where: { id } });
    return NextResponse.json({ msg: `「${post.title}」を削除しました。` });
  } catch (error) {
    console.error(error);
    // Prisma throws P2025 when no post matches the requested ID.
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2025"
    ) {
      return NextResponse.json(
        { error: "指定された投稿記事が見つかりませんでした" },
        { status: 404 },
      );
    }
    return NextResponse.json(
      { error: "投稿記事の削除に失敗しました" },
      { status: 500 },
    );
  }
};

type RequestBody = { 
    title: string; 
    content: string; 
    coverImageURL: string; 
    categoryIds: string[];
};

export const PUT = async (req: NextRequest, routeParams: RouteParams) => {
  try {
    const { id } = await routeParams.params;
    const { title, content, coverImageURL, categoryIds }: RequestBody = await req.json();
    const uniqueCategoryIds = [...new Set(categoryIds)];
    const existingCategories = await prisma.category.findMany({
      where: { id: { in: uniqueCategoryIds } },
      select: { id: true },
    });
    if (existingCategories.length !== uniqueCategoryIds.length) {
      return NextResponse.json(
        { error: "指定されたカテゴリのいくつかが存在しません" },
        { status: 400 },
      );
    }

    const post: Post = await prisma.post.update({
      where: { id },
      data: { 
        title, 
        content, 
        coverImageURL, 
        categories: {
            deleteMany: {}, 
            create: uniqueCategoryIds.map((categoryId) => ({
                category: { connect: { id: categoryId } },
            })),           
        },
      },
    });
    return NextResponse.json(post);
  } catch (error) {
    console.error(error);
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2025"
    ) {
      return NextResponse.json(
        { error: "指定された投稿記事が見つかりませんでした" },
        { status: 404 },
      );
    }
    return NextResponse.json(
      { error: "投稿記事の変更に失敗しました" },
      { status: 500 },
    );
  }
};
