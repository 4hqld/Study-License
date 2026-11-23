"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import type { Certification } from "@/db/schema";
import {
  createCertAction,
  updateCertAction,
  createQuestionAction,
  createScheduleAction,
  type FormState,
} from "./actions";

function Status({ state }: { state: FormState }) {
  if (!state) return null;
  if (state.error) return <p className="text-sm text-rose-700 dark:text-rose-400">{state.error}</p>;
  if (state.message) return <p className="text-sm text-emerald-700 dark:text-emerald-400">{state.message}</p>;
  return null;
}

/** 성공 시 폼 초기화 */
function useResetOnSuccess(state: FormState) {
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok) ref.current?.reset();
  }, [state]);
  return ref;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
    </label>
  );
}

type CertOpt = { id: number; name: string; subjects: string[] };

export function ScheduleForm({ certs }: { certs: CertOpt[] }) {
  const [state, action, pending] = useActionState(createScheduleAction, undefined);
  const ref = useResetOnSuccess(state);
  return (
    <form ref={ref} action={action} className="card h-fit space-y-3 p-5">
      <h2 className="font-bold">일정 추가</h2>
      <Field label="자격증 *">
        <select name="certId" required className="input">
          {certs.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </Field>
      <div className="grid grid-cols-3 gap-2">
        <Field label="연도 *">
          <input name="year" type="number" required defaultValue={new Date().getFullYear()} className="input" />
        </Field>
        <Field label="회차 *">
          <input name="round" required placeholder="1회" className="input" />
        </Field>
        <Field label="구분">
          <select name="stage" className="input">
            {["단일", "필기", "실기", "1차", "2차"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Field label="접수 시작">
          <input name="regStart" type="date" className="input" />
        </Field>
        <Field label="접수 마감">
          <input name="regEnd" type="date" className="input" />
        </Field>
        <Field label="시험 시작">
          <input name="examStart" type="date" className="input" />
        </Field>
        <Field label="시험 종료">
          <input name="examEnd" type="date" className="input" />
        </Field>
        <Field label="합격 발표">
          <input name="resultDate" type="date" className="input" />
        </Field>
      </div>
      <Field label="비고">
        <input name="note" placeholder="예: 큐넷 공고 기준" className="input" />
      </Field>
      <Status state={state} />
      <button disabled={pending} className="btn-primary w-full">
        추가
      </button>
    </form>
  );
}

export function QuestionForm({ certs, defaultCertId }: { certs: CertOpt[]; defaultCertId?: number }) {
  const [state, action, pending] = useActionState(createQuestionAction, undefined);
  const ref = useResetOnSuccess(state);
  const [certId, setCertId] = useState(defaultCertId ?? certs[0]?.id);
  const [type, setType] = useState<"written" | "practical">("written");
  const subjects = certs.find((c) => c.id === certId)?.subjects ?? [];
  return (
    <form ref={ref} action={action} className="card h-fit space-y-3 p-5">
      <h2 className="font-bold">문제 추가</h2>
      <input type="hidden" name="type" value={type} />
      <div className="grid grid-cols-2 rounded-xl border border-border p-1 text-sm">
        {(["written", "practical"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setType(t)}
            className={`rounded-lg py-1.5 font-medium ${type === t ? "bg-primary-soft text-primary" : "text-muted"}`}
          >
            {t === "written" ? "필기 (객관식)" : "실기 (주관식)"}
          </button>
        ))}
      </div>
      <Field label="자격증 *">
        <select name="certId" value={certId} onChange={(e) => setCertId(Number(e.target.value))} className="input">
          {certs.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </Field>
      <Field label="과목 *">
        <input name="subject" required list="subject-list" className="input" />
        <datalist id="subject-list">
          {subjects.map((s) => (
            <option key={s} value={s} />
          ))}
        </datalist>
      </Field>
      <Field label="출처 / 회차 (선택)">
        <input name="source" placeholder="예: 2026년 2회, AI 작성 문제" className="input" />
      </Field>
      <Field label="문제 *">
        <textarea name="question" required rows={3} className="input" />
      </Field>
      <Field label="코드 / SQL (선택)">
        <textarea name="code" rows={4} className="input font-mono text-xs" placeholder="문제에 딸린 코드가 있으면 입력" />
      </Field>
      {type === "written" ? (
        <>
          {[1, 2, 3, 4, 5].map((i) => (
            <Field key={i} label={`보기 ${i}${i <= 2 ? " *" : ""}`}>
              <input name={`choice${i}`} required={i <= 2} className="input" />
            </Field>
          ))}
          <Field label="정답 번호 *">
            <input name="answer" type="number" min={1} max={5} required className="input" />
          </Field>
        </>
      ) : (
        <>
          <Field label="모범답안 *">
            <textarea name="answerText" required rows={2} className="input" />
          </Field>
          <Field label="자동 채점 인정 답안 (한 줄에 하나, 공백·대소문자 무시)">
            <textarea name="acceptedAnswers" rows={3} className="input" placeholder={"예)\nCOCOMO\n코코모"} />
          </Field>
        </>
      )}
      <Field label="해설">
        <textarea name="explanation" rows={3} className="input" />
      </Field>
      <Status state={state} />
      <button disabled={pending} className="btn-primary w-full">
        추가
      </button>
    </form>
  );
}

/** 자격증 추가 폼. cert 를 넘기면 해당 자격증의 수정 폼이 된다. */
export function CertForm({ cert }: { cert?: Certification }) {
  const editing = !!cert;
  const [state, action, pending] = useActionState(editing ? updateCertAction : createCertAction, undefined);
  const resetRef = useResetOnSuccess(state);
  return (
    <form ref={editing ? undefined : resetRef} action={action} className="card h-fit space-y-3 p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-bold">{editing ? "자격증 수정" : "자격증 추가"}</h2>
        {editing && (
          <Link href="/admin?tab=certs" className="text-xs text-muted hover:text-foreground">
            취소 · 새로 추가
          </Link>
        )}
      </div>
      {editing && <input type="hidden" name="id" value={cert.id} />}
      <div className="grid grid-cols-2 gap-2">
        <Field label="이름 *">
          <input name="name" required defaultValue={cert?.name} className="input" />
        </Field>
        <Field label="약칭">
          <input name="shortName" defaultValue={cert?.shortName ?? ""} className="input" />
        </Field>
      </div>
      <Field label="슬러그 (URL) *">
        <input name="slug" required placeholder="engineer-xxx" defaultValue={cert?.slug} className="input" />
      </Field>
      {editing && (
        <p className="-mt-2 text-xs text-muted">슬러그를 바꾸면 자격증 페이지 주소가 바뀌어 기존 링크·검색 결과가 끊깁니다.</p>
      )}
      <div className="grid grid-cols-2 gap-2">
        <Field label="구분">
          <select name="category" defaultValue={cert?.category} className="input">
            {["국가기술", "국가공인 민간", "민간", "국제"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Field>
        <Field label="분야">
          <select name="field" defaultValue={cert?.field} className="input">
            {["개발", "데이터", "보안", "네트워크", "시스템", "클라우드", "사무"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Field>
      </div>
      <Field label="시행기관">
        <input name="issuer" defaultValue={cert?.issuer} className="input" />
      </Field>
      <Field label="설명">
        <textarea name="description" rows={editing ? 5 : 3} defaultValue={cert?.description} className="input" />
      </Field>
      <Field label="시험 과목 (쉼표로 구분)">
        <input name="subjects" defaultValue={cert?.subjects.join(", ")} className="input" />
      </Field>
      <Field label="응시자격">
        <input name="eligibility" defaultValue={cert?.eligibility ?? ""} className="input" />
      </Field>
      <Field label="합격기준">
        <input name="passCriteria" defaultValue={cert?.passCriteria ?? ""} className="input" />
      </Field>
      <div className="grid grid-cols-2 gap-2">
        <Field label="응시료">
          <input name="fee" defaultValue={cert?.fee ?? ""} className="input" />
        </Field>
        <Field label="난이도 (1~5)">
          <input name="difficulty" type="number" min={1} max={5} defaultValue={cert?.difficulty ?? 3} className="input" />
        </Field>
      </div>
      <Field label="공식 사이트 URL">
        <input name="officialUrl" type="url" defaultValue={cert?.officialUrl ?? ""} className="input" />
      </Field>
      <Status state={state} />
      <button disabled={pending} className="btn-primary w-full">
        {editing ? "저장" : "추가"}
      </button>
    </form>
  );
}
