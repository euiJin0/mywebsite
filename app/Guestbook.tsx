"use client";

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { auth, db, isFirebaseConfigured } from "./firebase";

type GuestbookMessage = {
  id: string;
  name: string;
  message: string;
  createdAt?: {
    toDate: () => Date;
  };
};

const MAX_NAME_LENGTH = 24;
const MAX_MESSAGE_LENGTH = 220;
const ADMIN_EMAIL = process.env.NEXT_PUBLIC_GUESTBOOK_ADMIN_EMAIL?.toLowerCase() ?? "";

function formatDate(message: GuestbookMessage) {
  const date = message.createdAt?.toDate();

  if (!date) {
    return "방금 전";
  }

  return new Intl.DateTimeFormat("ko-KR", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export default function Guestbook() {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<GuestbookMessage[]>([]);
  const [isLoading, setIsLoading] = useState(isFirebaseConfigured);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState("");
  const isAdmin = Boolean(user?.email && user.email.toLowerCase() === ADMIN_EMAIL);

  const messagesQuery = useMemo(() => {
    if (!db) {
      return null;
    }

    return query(
      collection(db, "guestbookMessages"),
      orderBy("createdAt", "desc"),
      limit(12),
    );
  }, []);

  useEffect(() => {
    if (!messagesQuery) {
      return;
    }

    return onSnapshot(
      messagesQuery,
      (snapshot) => {
        setMessages(
          snapshot.docs.map((doc) => ({
            id: doc.id,
            ...(doc.data() as Omit<GuestbookMessage, "id">),
          })),
        );
        setIsLoading(false);
      },
      () => {
        setStatus("방명록을 불러오지 못했어요. Firestore 규칙과 설정을 확인해 주세요.");
        setIsLoading(false);
      },
    );
  }, [messagesQuery]);

  useEffect(() => {
    if (!auth) {
      return;
    }

    return onAuthStateChanged(auth, setUser);
  }, []);

  async function handleAdminSignIn() {
    if (!auth) {
      setStatus("Firebase 환경 변수를 넣으면 관리자 로그인이 활성화됩니다.");
      return;
    }

    try {
      const provider = new GoogleAuthProvider();
      const credential = await signInWithPopup(auth, provider);
      const email = credential.user.email?.toLowerCase();

      if (!ADMIN_EMAIL) {
        setStatus("관리자 이메일 설정이 비어 있어요. NEXT_PUBLIC_GUESTBOOK_ADMIN_EMAIL 값을 확인해 주세요.");
      } else if (email === ADMIN_EMAIL) {
        setStatus("관리자로 로그인했어요.");
      } else {
        setStatus(`${credential.user.email ?? "현재 계정"}은 관리자 계정이 아니어서 삭제 권한이 없어요.`);
      }
    } catch {
      setStatus("Google 로그인에 실패했어요. Firebase Authentication 설정을 확인해 주세요.");
    }
  }

  async function handleAdminSignOut() {
    if (!auth) {
      return;
    }

    await signOut(auth);
    setStatus("관리자 로그아웃이 완료됐어요.");
  }

  async function handleDelete(messageId: string) {
    if (!db || !isAdmin) {
      setStatus("관리자만 방명록 댓글을 삭제할 수 있어요.");
      return;
    }

    const shouldDelete = window.confirm("이 방명록 댓글을 삭제할까요?");

    if (!shouldDelete) {
      return;
    }

    setDeletingId(messageId);
    setStatus("");

    try {
      await deleteDoc(doc(db, "guestbookMessages", messageId));
      setStatus("방명록 댓글을 삭제했어요.");
    } catch {
      setStatus("삭제하지 못했어요. 관리자 이메일과 Firestore 규칙을 확인해 주세요.");
    } finally {
      setDeletingId("");
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedName = name.trim();
    const trimmedMessage = message.trim();

    if (!db) {
      setStatus("Firebase 환경 변수를 넣으면 방명록이 활성화됩니다.");
      return;
    }

    if (!trimmedName || !trimmedMessage) {
      setStatus("이름과 메시지를 모두 적어 주세요.");
      return;
    }

    setIsSubmitting(true);
    setStatus("");

    try {
      await addDoc(collection(db, "guestbookMessages"), {
        name: trimmedName.slice(0, MAX_NAME_LENGTH),
        message: trimmedMessage.slice(0, MAX_MESSAGE_LENGTH),
        createdAt: serverTimestamp(),
      });

      setName("");
      setMessage("");
      setStatus("남겨 주신 글을 방명록에 저장했어요.");
    } catch {
      setStatus("저장하지 못했어요. Firestore 쓰기 권한을 확인해 주세요.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="section guestbook-section" id="guestbook" aria-labelledby="guestbook-title">
      <div className="section-heading guestbook-heading">
        <div>
          <span className="section-index mono-label">05 / GUESTBOOK</span>
          <h2 id="guestbook-title">방명록을 남겨 주세요.</h2>
        </div>
        <div className="guestbook-heading-copy">
          <p>짧은 인사, 응원, 같이 만들어 보고 싶은 아이디어를 편하게 남길 수 있어요.</p>
          {isFirebaseConfigured ? (
            <div className="guestbook-admin">
              {user ? (
                <>
                  <span className={isAdmin ? "guestbook-admin-badge is-active" : "guestbook-admin-badge"}>
                    {isAdmin ? "관리자" : user.email}
                  </span>
                  <button className="button button-secondary" onClick={handleAdminSignOut} type="button">
                    로그아웃
                  </button>
                </>
              ) : (
                <button className="button button-secondary" onClick={handleAdminSignIn} type="button">
                  관리자 Google 로그인
                </button>
              )}
            </div>
          ) : null}
        </div>
      </div>

      <div className="guestbook-grid">
        <form className="guestbook-form" onSubmit={handleSubmit}>
          <label>
            <span>이름</span>
            <input
              maxLength={MAX_NAME_LENGTH}
              onChange={(event) => setName(event.target.value)}
              placeholder="이름을 입력하세요"
              value={name}
            />
          </label>

          <label>
            <span>메시지</span>
            <textarea
              maxLength={MAX_MESSAGE_LENGTH}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="방명록에 남길 말을 적어 주세요"
              rows={5}
              value={message}
            />
          </label>

          <div className="guestbook-actions">
            <span className="guestbook-count">{message.length}/{MAX_MESSAGE_LENGTH}</span>
            <button className="button button-primary" disabled={isSubmitting} type="submit">
              {isSubmitting ? "저장 중..." : "남기기"}
            </button>
          </div>

          {status ? <p className="guestbook-status" role="status">{status}</p> : null}
        </form>

        <div className="guestbook-list" aria-live="polite">
          {!isFirebaseConfigured ? (
            <div className="guestbook-empty">
              <strong>Firebase 설정이 필요해요.</strong>
              <p>.env.local에 NEXT_PUBLIC_FIREBASE_* 값을 넣으면 바로 연결됩니다.</p>
            </div>
          ) : isLoading ? (
            <div className="guestbook-empty">
              <strong>불러오는 중...</strong>
              <p>Firestore에서 방명록을 가져오고 있어요.</p>
            </div>
          ) : messages.length === 0 ? (
            <div className="guestbook-empty">
              <strong>아직 남겨진 글이 없어요.</strong>
              <p>첫 번째 방명록을 남겨 주세요.</p>
            </div>
          ) : (
            messages.map((item) => (
              <article className="guestbook-card" key={item.id}>
                <div className="guestbook-card-top">
                  <strong>{item.name}</strong>
                  <div className="guestbook-card-meta">
                    <time>{formatDate(item)}</time>
                    {isAdmin ? (
                      <button
                        className="guestbook-delete"
                        disabled={deletingId === item.id}
                        onClick={() => void handleDelete(item.id)}
                        type="button"
                      >
                        {deletingId === item.id ? "삭제 중" : "삭제"}
                      </button>
                    ) : null}
                  </div>
                </div>
                <p>{item.message}</p>
              </article>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
