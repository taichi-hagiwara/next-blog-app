# Template execution contract

## Reference

- Reference DOCX: `C:\Users\newta\Downloads\NN-課題2-氏名.docx`
- SHA-256: `B0637A25EFA4A6568C26EE9A2B0EE887F0171E99E8A4869DDFDBEA899CCECA69`
- Render attempt: `docx-work/template-render`; failed because the bundled LibreOffice renderer (`soffice.exe`) is unavailable. Page count is unresolved.
- Text and section evidence: `docx-work/template-extract.txt` and `docx-work/template-runs.txt`.
- Two embedded PNGs were extracted to `docx-work/template-media/`. They depict a category UI that does not match the current repository, so remove those drawings from the final rather than present them as current screenshots.

## Page and recurring elements

- One section, A4 landscape (11.69 x 8.27 in), margins: left/right 0.63 in, top 0.75 in, bottom 0.59 in.
- Header text: `2026年度プログラミング3（課題2）`.
- Footer contains tab stops and no meaningful text; preserve it.
- No tables. Body text uses Normal paragraphs. Source body fonts include Meiryo UI and Consolas.
- Keep the landscape page system and header/footer. Add a concise document title in the source style family, then use the existing three feature-section sequence and add a public reading section.

## Slot map

- `word/document.xml`, body paragraph 0: submitter placeholder. Replace with a neutral fill-in prompt because the user's name and student number were not supplied.
- Paragraph 1: replace placeholder repository URL with the observed Git remote `https://github.com/taichi-hagiwara/next-blog-app` and remove red instruction text.
- Paragraphs 3-10: category-management section. Keep heading, remove template instructions and mismatched sample screenshots, and write accurate descriptions of `/admin/categories/new`, `/admin/categories/[id]`, and their APIs.
- Paragraphs 13-20: new-post section. Explain `/admin/posts/new`, required/optional fields, tag selection, and POST behavior.
- Paragraphs 21-27: post update/delete section. State accurately that the current code has the API at `/api/admin/posts/[id]` and does not have a `/admin/posts/[id]` editing page.
- Paragraph 28: remove the red/black template instruction and use the slot for public listing/detail behavior.
- Preserve the source header/footer, section geometry, numbering, styles, and package relationships unless a content change requires otherwise.

## Content facts

- Category list is loaded from `GET /api/categories`; create, rename, and delete use the admin category endpoints.
- New post form is `/admin/posts/new`; title is required, body and cover image URL are optional, tags are optional category selections.
- Post list and single-post API endpoints are `/api/posts` and `/api/posts/[id]`; the public detail screen is `/posts/[id]`.
- Admin post update/delete endpoints are `/api/admin/posts/[id]`. No browser editing page exists at `/admin/posts/[id]`.
- Prisma is configured for PostgreSQL. Avoid claiming a live connection: recent read-only `prisma db pull --print` failed with P1001.

## Fidelity gates

- Keep the retained reference byte-for-byte unchanged.
- Final may change body content and remove the two mismatched screenshot drawings. Preserve page geometry and header/footer.
- Visual render could not be completed because the configured renderer cannot find LibreOffice. Structural checks and package-part comparison are required; report the renderer limitation if no supported renderer is available.
