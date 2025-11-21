"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

type User = {
  id: number;
  name: string;
  age: number;
  images?: string | null;
};

export default function DashboardPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [name, setName] = useState<string>("");
  const [age, setAge] = useState<number>(0);
  const [file, setFile] = useState<File | null>(null);
  const [editing, setEditing] = useState<User | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability
    fetchUsers();
  }, []);
  async function fetchUsers() {
    const res = await fetch("/api/users");
    const data = await res.json();
    setUsers(data);
  }

  //console.log("fetched users",users);

  async function handleUpload(): Promise<string | null> {
    if (!file) return null;
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", {
      method: "POST",
      body: fd,
    });
    const data = await res.json();
    return data.path || null;
  }
  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const imgPath = await handleUpload();
    await fetch("/api/users", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name,
        age,
        images: imgPath,
      }),
    });
    setName("");
    setAge(0);
    setFile(null);
    fetchUsers();
  }

  async function handleDelete(id: number) {
    if (!confirm("هل أنت متأكد أنك تريد الحذف؟")) return;
    await fetch(`/api/users/${id}`, {
      method: "DELETE",
    });
    fetchUsers();
  }

  async function startEdit(u: User) {
    setEditing(u);
    setName(u.name);
    setAge(u.age);
  }

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    let imgPath = editing?.images ?? null;
    if (file) {
      const uploadedImage = await handleUpload();
      if (uploadedImage) imgPath = uploadedImage;
    }
    await fetch(`/api/users/${editing?.id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name,
        age,
        images: imgPath,
      }),
    });
    setName("");
    setAge(0);
    setFile(null);
    setEditing(null);
    fetchUsers();
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl mb-4 text-center">لوحة إدارة المستخدمين</h1>

      <form
        className="flex flex-col gap-2 mb-6 border-2 p-4 rounded w-[60%] mx-auto"
        onSubmit={editing ? handleUpdate : handleCreate}
      >
        <input
          type="text"
          placeholder="الاسم"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="border-2"
        />
        <input
          type="number"
          placeholder="العمر"
          value={age}
          onChange={(e) => setAge(Number(e.target.value))}
          className="border-2"
          required
        />
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          className="border-2"
        />
        <button type="submit" className="bg-blue-600 text-white p-2 rounded">
          {editing ? "Update" : "Add"}
        </button>

        {editing && (
          <button
            type="button"
            className="bg-gray-400 text-white p-2 rounded"
            onClick={() => {
              setEditing(null);
              setName("");
              setAge(18);
              setFile(null);
            }}
          >
            إلغاء
          </button>
        )}
      </form>

      <table className="w-full border text-center">
        <thead>
          <tr className="bg-gray-200">
            <th>ID</th>
            <th>الاسم</th>
            <th>العمر</th>
            <th>الصورة</th>
            <th>إجراءات</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id} className="border-t">
              <td>{u.id}</td>
              <td>{u.name}</td>
              <td>{u.age}</td>
              <td>
                {u.images ? (
                  <Image
                    src={u.images}
                    alt="img"
                    width={60}
                    height={60}
                    className=" mx-auto p-1"
                    priority
                  />
                ) : (
                  "لا توجد"
                )}
              </td>
              <td>
                <button
                  onClick={() => startEdit(u)}
                  className="text-blue-600 mr-2"
                >
                  تعديل
                </button>
                <button
                  onClick={() => handleDelete(u.id!)}
                  className="text-red-600"
                >
                  حذف
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
