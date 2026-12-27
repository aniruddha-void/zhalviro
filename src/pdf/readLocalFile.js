function formatSizeKb(size) {
  return Math.max(1, Math.round(size / 1024))
}

async function extractPdfTextLocally(file) {
  const [pdfjsLib, workerModule] = await Promise.all([
    import('pdfjs-dist'),
    import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
  ])

  pdfjsLib.GlobalWorkerOptions.workerSrc = workerModule.default

  const buffer = await file.arrayBuffer()
  const loadingTask = pdfjsLib.getDocument({ data: buffer })
  const pdf = await loadingTask.promise
  const pageTexts = []

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum += 1) {
    const page = await pdf.getPage(pageNum)
    const content = await page.getTextContent()
    const line = content.items
      .map((item) => item.str || '')
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim()
    if (line) {
      pageTexts.push(line)
    }
  }

  return pageTexts.join('\n').trim()
}

export async function readLocalFile(file) {
  const lowerName = file.name.toLowerCase()
  const sizeKb = formatSizeKb(file.size)

  if (lowerName.endsWith('.txt')) {
    const text = (await file.text()).trim()
    if (!text) {
      return {
        ok: false,
        status: 'Could not read text from this file. Paste the text instead.',
      }
    }
    return {
      ok: true,
      text,
      status: `Loaded locally: ${file.name} (${sizeKb} KB) — zero upload.`,
    }
  }

  if (lowerName.endsWith('.pdf')) {
    try {
      const extracted = await extractPdfTextLocally(file)
      if (!extracted) {
        return {
          ok: false,
          status: 'Could not read text from this PDF. Paste the text instead.',
        }
      }
      return {
        ok: true,
        text: extracted,
        status: `Extracted locally: ${file.name} (${sizeKb} KB) — zero upload.`,
      }
    } catch {
      return {
        ok: false,
        status: 'Could not read text from this PDF. Paste the text instead.',
      }
    }
  }

  return {
    ok: false,
    status: 'Could not read text from this PDF. Paste the text instead.',
  }
}
