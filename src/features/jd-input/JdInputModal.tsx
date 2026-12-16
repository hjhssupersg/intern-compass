import { useState } from 'react'
import { Modal } from '../../components/Modal'
import { createLlmParser } from '../../lib/parser/llmParser'
import { isJdTextTooShort } from '../../lib/parser/keywordParser'
import type { Job, ParsedJD } from '../../types'
import { ParsedJobForm } from './ParsedJobForm'

const parser = createLlmParser()

interface JdInputModalProps {
  jobs: Job[]
  onClose: () => void
  onAdd: (job: Job) => void
}

const GHOST_BUTTON =
  'min-h-[40px] rounded-lg px-4 text-sm font-medium text-slate-500 transition hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500'
const PRIMARY_BUTTON =
  'min-h-[40px] rounded-full bg-indigo-600 px-5 text-sm font-semibold text-white shadow-card transition enabled:hover:bg-indigo-500 enabled:active:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500'

export function JdInputModal({ jobs, onClose, onAdd }: JdInputModalProps) {
  const [text, setText] = useState('')
  const [parsed, setParsed] = useState<ParsedJD | null>(null)
  const [parsing, setParsing] = useState(false)
  const [confirmClose, setConfirmClose] = useState(false)

  const tooShort = isJdTextTooShort(text)

  function requestClose() {
    if (text.trim() || parsed) setConfirmClose(true)
    else onClose()
  }

  async function handleParse() {
    if (tooShort) return
    setParsing(true)
    setParsed(await parser.parse(text))
    setParsing(false)
  }

  return (
    <Modal title={parsed ? '核对解析结果' : '粘贴岗位 JD'} onClose={requestClose}>
      {confirmClose ? (
        <div>
          <p className="text-sm text-slate-600">这段 JD 还没有加入看板，确定放弃吗？</p>
          <div className="mt-5 flex justify-end gap-2">
            <button type="button" onClick={() => setConfirmClose(false)} className={GHOST_BUTTON}>
              继续编辑
            </button>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] rounded-full bg-red-500 px-5 text-sm font-semibold text-white transition hover:bg-red-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500"
            >
              放弃并关闭
            </button>
          </div>
        </div>
      ) : parsed ? (
        <ParsedJobForm
          parsed={parsed}
          rawText={text}
          jobs={jobs}
          onAdd={onAdd}
          onBack={() => setParsed(null)}
        />
      ) : (
        <div>
          <textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={12}
            autoFocus
            spellCheck={false}
            placeholder={
              '把招聘帖里的岗位描述整段粘进来，例如：\n\n【字节跳动】2027 届后端开发实习生\n工作地点：北京\n任职要求：\n1. 熟悉 Java、Spring Boot，了解 MySQL、Redis\n投递截止时间：2026年12月31日'
            }
            className="w-full resize-y rounded-xl border border-slate-200 p-3 text-sm leading-relaxed text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
          />
          <div className="mt-1.5 flex items-center gap-2 text-xs">
            {text.trim() === '' ? (
              <p className="text-slate-400">请粘贴完整的岗位描述，含公司、岗位、技术栈、截止日期时识别最准</p>
            ) : tooShort ? (
              <p role="alert" className="text-red-600">
                请粘贴完整的岗位描述（至少 30 字，当前 {text.trim().length} 字）
              </p>
            ) : (
              <p className="text-slate-400">已输入 {text.trim().length} 字</p>
            )}
          </div>
          <div className="mt-4 flex items-center gap-2">
            <button type="button" onClick={requestClose} className={GHOST_BUTTON}>
              取消
            </button>
            <button
              type="button"
              onClick={handleParse}
              disabled={tooShort || parsing}
              className={`${PRIMARY_BUTTON} ml-auto`}
            >
              {parsing ? '解析中…' : '解析'}
            </button>
          </div>
        </div>
      )}
    </Modal>
  )
}
