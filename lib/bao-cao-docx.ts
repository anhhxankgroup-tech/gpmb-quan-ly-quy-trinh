import { AlignmentType, Document, Packer, Paragraph, TextRun } from 'docx';
import type { BaoCaoTuan } from './engine/bao-cao-tuan';

const FONT = 'Times New Roman';
const run = (text: string, o: { bold?: boolean; italics?: boolean; size?: number } = {}) => new TextRun({ text, font: FONT, size: o.size ?? 26, bold: o.bold, italics: o.italics });

/** Xuất báo cáo tuần thành tệp Word: tiêu đề, khoảng thời gian, mỗi dự án một mục, tiến độ gạch đầu dòng (FR19). */
export async function baoCaoRaDocx(bc: BaoCaoTuan): Promise<Buffer> {
  const con: Paragraph[] = [
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 100 }, children: [run(bc.tieuDe, { bold: true, size: 28 })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 300 }, children: [run(bc.khoang, { italics: true })] }),
  ];
  for (const phan of bc.phan) {
    con.push(new Paragraph({ spacing: { before: 200, after: 100 }, children: [run(phan.ten, { bold: true })] }));
    phan.muc.forEach((m, i) => {
      con.push(new Paragraph({ spacing: { before: 120, after: 60 }, children: [run(`${i + 1}. ${m.ten}`, { bold: true })] }));
      m.dong.forEach((d) => con.push(new Paragraph({ spacing: { after: 40 }, indent: { left: 360 }, children: [run('- ' + d)] })));
    });
  }
  if (bc.phan.every((p) => p.muc.length === 0)) con.push(new Paragraph({ children: [run('Không có dự án nào trong phạm vi của người lập báo cáo.', { italics: true })] }));
  const doc = new Document({ styles: { default: { document: { run: { font: FONT, size: 26 } } } }, sections: [{ properties: { page: { margin: { top: 1134, bottom: 1134, left: 1701, right: 1134 } } }, children: con }] });
  return Buffer.from(await Packer.toBuffer(doc));
}
