from pathlib import Path
import os
import zipfile
from docx import Document
from docx.shared import Pt, RGBColor
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

reference = Path(r"C:\Users\newta\Downloads\NN-課題2-氏名.docx")
output = Path(r"C:\Users\workspace\vscord\naxtJS\next-blog-app\NextBlogApp_機能解説.docx")
doc = Document(str(reference))


def reset_paragraph(paragraph, text="", *, bold=False, size=11, color="000000"):
    paragraph.clear()
    run = paragraph.add_run(text)
    run.font.name = "ＭＳ 明朝"
    r_fonts = run._element.get_or_add_rPr().rFonts
    r_fonts.set(qn("w:ascii"), "ＭＳ 明朝")
    r_fonts.set(qn("w:hAnsi"), "ＭＳ 明朝")
    r_fonts.set(qn("w:eastAsia"), "ＭＳ 明朝")
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.color.rgb = RGBColor.from_string(color)
    paragraph.paragraph_format.space_after = Pt(7)
    paragraph.paragraph_format.line_spacing = 1.15
    return run


paragraphs = doc.paragraphs
reset_paragraph(paragraphs[0], "提出者：氏名・学籍番号を記入", size=10)
reset_paragraph(
    paragraphs[1],
    "リポジトリ：https://github.com/taichi-hagiwara/next-blog-app",
    size=10,
)
reset_paragraph(
    paragraphs[2],
    "NextBlogApp は、記事を「書く・整理する・見つける」流れを一つにつないだブログアプリです。投稿の必須項目を絞って書き始めやすくし、カテゴリや検索で読みたい記事へすぐたどり着けるようにしました。管理者には登録から編集・削除までの一貫した操作を用意しています。画面撮影はPCで1366×768程度を目安にし、操作対象と結果が伝わる範囲を収めます。",
)

reset_paragraph(paragraphs[3], "■ 記事を整理しやすいカテゴリ管理", bold=True, size=16)
reset_paragraph(paragraphs[4], "撮影案：カテゴリ一覧でカテゴリ名と各行の「編集」「削除」ボタンが見える画面を撮ります。新規作成フォームは別カットにし、入力欄と一覧が入る位置にします。")
reset_paragraph(paragraphs[5], "")
reset_paragraph(paragraphs[6], "【画面や機能の解説・アピールポイント】", bold=True, size=12)
reset_paragraph(
    paragraphs[7],
    "カテゴリをタグとして使うことで、投稿をテーマごとに整理できます。/admin/categories では一覧から対象を見つけ、各行の「編集」「削除」へ進めます。投稿が増えても分類を保ちやすく、公開側の絞り込みにもつながる設計です。",
)
reset_paragraph(
    paragraphs[8],
    "追加は /admin/categories/new から行い、カテゴリ名は2〜16文字、重複も入力時に確認します。入力ルールを先に示すことで、登録後のやり直しを減らします。データの取得・追加は GET /api/categories と POST /api/admin/categories が担当します。",
)
reset_paragraph(
    paragraphs[9],
    "編集画面には現在の名前が入った状態で表示され、変更内容だけを更新できます。削除前には確認を挟み、処理後は一覧へ戻ります。名前の変更と削除は PUT /api/admin/categories/[id]、DELETE /api/admin/categories/[id] に分けています。",
)
reset_paragraph(
    paragraphs[10],
    "カテゴリがまだない場合は投稿フォームから作成画面へ案内するため、初期状態でも次の操作が分かります。管理者が迷わず分類を整えられ、投稿側でも同じカテゴリを再利用できます。",
)

reset_paragraph(paragraphs[13], "■ 書き始めやすく、管理しやすい投稿機能", bold=True, size=16)
reset_paragraph(
    paragraphs[14],
    "撮影案：投稿一覧ではカテゴリの絞り込みメニューと各投稿の「編集」ボタンが同時に見える状態を撮ります。新規投稿はタイトル欄とタグ選択欄が見える位置で撮ります。",
)
reset_paragraph(paragraphs[15], "")
reset_paragraph(paragraphs[16], "【画面や機能の解説・アピールポイント】", bold=True, size=12)
reset_paragraph(
    paragraphs[17],
    "投稿一覧 /admin/posts は、タイトル・本文の抜粋・タグを一目で比べられるカード表示です。タグで絞り込めるので、件数が増えても目的の記事を探しやすく、カードから編集へすぐ移れます。",
)
reset_paragraph(
    paragraphs[18],
    "新規投稿 /admin/posts/new ではタイトルだけを必須にし、本文・カバーイメージ URL・タグは任意にしました。まずタイトルだけで下書き相当の記事を作れるため、入力項目の多さで投稿をためらいにくくなります。画像はURLを指定する方式で、既存の画像をそのまま活用できます。",
)
reset_paragraph(
    paragraphs[19],
    "タグはチェックボックスで複数選択でき、記事を複数のテーマにまたがって整理できます。送信内容は POST /api/admin/posts にまとめて渡し、登録結果を画面に返します。フォームとAPIの役割を分け、入力画面からデータ保存までの流れを明確にしています。",
)
reset_paragraph(
    paragraphs[20],
    "送信中の二重操作を防ぎ、タグの読み込み中や通信エラーも画面に表示します。利用者が今の状態を把握できるため、操作結果が分からないまま待つ不安を抑えます。",
)

reset_paragraph(paragraphs[21], "■ 投稿内容をまとめて更新・削除", bold=True, size=16)
reset_paragraph(
    paragraphs[22],
    "撮影案：既存投稿を開き、タイトル・本文・カバー画像 URL・選択済みタグと「変更を保存」ボタンが見える状態にします。",
)
reset_paragraph(paragraphs[23], "")
reset_paragraph(paragraphs[24], "【画面や機能の解説・アピールポイント】", bold=True, size=12)
reset_paragraph(
    paragraphs[25],
    "投稿の編集画面 /admin/posts/[id] では、既存のタイトル・本文・画像URL・タグを読み込み、必要な項目だけ整えて保存できます。複数タグもチェックボックスで見直せるため、公開後の内容変更にも対応できます。",
)
reset_paragraph(
    paragraphs[26],
    "保存時は PUT /api/admin/posts/[id] に内容とタグの選択を送り、投稿本体とカテゴリの紐づけをまとめて更新します。登録・編集で同じ項目を扱えるため、管理方法が一貫しています。",
)
reset_paragraph(
    paragraphs[27],
    "投稿一覧では「編集」に加えて「削除」も選べます。トップページでも管理者としてログイン中は同じ操作を利用できます。削除前に確認を表示し、完了した投稿はその場で一覧から取り除きます。削除処理は DELETE /api/admin/posts/[id] に集約しています。",
)

reset_paragraph(
    paragraphs[28],
    "■ 公開トップと記事詳細（/ と /posts/[id]）",
    bold=True,
    size=16,
)

# Add a short purpose-specific title before the template's submitter metadata.
title = doc.add_paragraph(style="Title")
title_run = title.add_run("NextBlogApp の特長と工夫")
title_run.font.name = "ＭＳ 明朝"
title_fonts = title_run._element.get_or_add_rPr().rFonts
title_fonts.set(qn("w:ascii"), "ＭＳ 明朝")
title_fonts.set(qn("w:hAnsi"), "ＭＳ 明朝")
title_fonts.set(qn("w:eastAsia"), "ＭＳ 明朝")
title_run.font.size = Pt(22)
title_run.font.bold = True
title_run.font.color.rgb = RGBColor(0, 0, 0)
title._p.getparent().remove(title._p)
doc._body._element.insert(0, title._p)

# Add the public-page explanation and screenshot advice after the existing final section heading.
public_text = (
    "公開トップページ / は、記事カードからタイトル・抜粋・カバー画像・タグ・投稿日を見渡せる入口です。記事を選ぶと詳細へ進みます。管理者でログインしている場合は、カード上で編集・削除にも進めるため、閲覧中に見つけた記事をすぐ管理できます。",
    "カテゴリ、タイトル検索、並べ替えを一つの検索カードにまとめ、探し方を迷いにくくしました。新しい順・古い順・タイトル順を切り替えられ、絞り込みと検索も組み合わせられます。「新規作成」は検索カードから独立させ、探す操作と作る操作を見分けやすくしています。",
    "記事詳細 /posts/[id] では本文とタグを含む一記事の情報を読めます。画面撮影では、トップページの検索カードと投稿一覧を一枚に収め、別カットで検索・カテゴリ指定後の結果を見せると、探しやすさが伝わります。管理画面は一覧の編集・削除ボタン、新規投稿は任意入力項目、記事詳細はタイトル・画像・タグ・本文が見える範囲を撮影してください。",
)
for text in public_text:
    p = doc.add_paragraph()
    reset_paragraph(p, text)

rubric_text = (
    ("■ UI/UX・独自機能・ライブラリの活用", True, 16),
    ("【UI/UXの工夫】投稿フォームはタイトルのみ必須とし、タイトルの100文字制限やURL入力欄など、入力内容に合ったHTML属性と画面内バリデーションを使っています。カテゴリ名は2〜16文字・重複不可として入力中にエラーを示し、不正な状態では送信ボタンを無効にします。読み込み中・送信中・成功・失敗を表示し、カテゴリがない場合の案内や削除前の確認も用意しました。管理ページは認証状態を確認し、未ログインならログイン画面へ誘導します。", False, 11),
    ("【独自機能】トップページではカテゴリ絞り込みとタイトル検索を組み合わせ、新しい順・古い順・タイトル順で並べ替えできます。管理者は公開トップからも投稿を編集・削除でき、記事を見つけてから管理操作に移る手間を減らします。カテゴリを複数タグとして付けられるため、一つの記事を複数のテーマで整理できます。", False, 11),
    ("【ライブラリ活用】Next.js の App Router で画面と API ルートを構成し、React の state と effect でフォーム、検索、読み込み状態を管理します。Prisma をデータアクセスに、Supabase Auth をログイン状態の管理に使用し、Tailwind CSS で画面のレイアウトと状態表示を整えています。Font Awesome は操作・状態を示すアイコンに使っています。react-hook-form と Zod は導入せず、React の controlled form と HTML の required・maxLength・type=url、および必要な独自チェックで入力を検証しています。", False, 11),
)
for text, bold, size in rubric_text:
    p = doc.add_paragraph()
    reset_paragraph(p, text, bold=bold, size=size)

doc.core_properties.title = "NextBlogApp の特長と工夫"
doc.core_properties.subject = "NextBlogApp の強み、UI/UX、独自機能、ライブラリ活用"
output.parent.mkdir(parents=True, exist_ok=True)
doc.save(str(output))

# Start from the untouched template package and replace only document.xml.
# This keeps its original styles, header/footer, relationships, and other parts byte-for-byte.
draft_document_xml = zipfile.ZipFile(output).read("word/document.xml")
temporary = output.with_suffix(".tmp.docx")
with zipfile.ZipFile(reference, "r") as source, zipfile.ZipFile(
    temporary, "w", compression=zipfile.ZIP_DEFLATED
) as target:
    for info in source.infolist():
        data = (
            draft_document_xml
            if info.filename == "word/document.xml"
            else source.read(info.filename)
        )
        target.writestr(info, data)
os.replace(temporary, output)
print(output)
