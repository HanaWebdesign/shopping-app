import { useState, useEffect } from "react";
import "./App.css";

function getCurrentMonth() {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  return `${d.getFullYear()}-${month}`;
}

function App() {
  const [date, setDate] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");

  // ★ 初期値を localStorage から読む形に変更
  const [items, setItems] = useState(() => {
    const saved = localStorage.getItem("shopping-items");
    if (!saved) return [];
    try {
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      console.error("保存データの読み込みに失敗しました", e);
      return [];
    }
  });

  const [filterMonth, setFilterMonth] = useState(getCurrentMonth());

  // ★ items が変わるたびに保存（これは今まで通り）
  useEffect(() => {
    localStorage.setItem("shopping-items", JSON.stringify(items));
  }, [items]);
  // 追加
  const handleAdd = () => {
    const trimmedName = name.trim();
    const value = Number(price);

    if (!date || !trimmedName || !category || isNaN(value) || value <= 0) {
      alert("日付・品名・カテゴリ・金額は全部ちゃんと入力してね");
      return;
    }

    setItems((prev) => [
      ...prev,
      {
        id: Date.now(),
        date,
        name: trimmedName,
        category,
        price: value,
      },
    ]);

    setName("");
    setPrice("");
    setCategory("");
    // 日付は残す
  };

  // 削除
  const handleDelete = (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  // 日付順（古い→新しい）
  const sortedItems = [...items].sort(
    (a, b) => new Date(a.date) - new Date(b.date)
  );

  // 表示する月だけに絞る
  const monthItems = sortedItems.filter(
    (item) => item.date.slice(0, 7) === filterMonth
  );

  // 月合計
  const monthTotal = monthItems.reduce((sum, item) => sum + item.price, 0);

  // ★ 日ごとにグループ化（ { "2025-12-03": [...], "2025-12-05": [...] } の形になる ）
  const dailyGroups = {};

      monthItems.forEach((item) => {
        if (!dailyGroups[item.date]) {
          dailyGroups[item.date] = [];
        }
        dailyGroups[item.date].push(item);
      });

// ★ dailyGroups を配列化して日付順に並べる
  const dailyList = Object.entries(dailyGroups).sort(
  (a, b) => new Date(a[0]) - new Date(b[0])
);

  return (
    
    <div className="app-card">
            <p style={{ fontSize: "12px", color: "#888" }}>
        全データ件数: {items.length} / この月の件数: {monthItems.length}
      </p>
      <h1>買い物リスト</h1>

      {/* フォーム部分 */}
      <div className="form-row">
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />

        <input
          type="text"
          placeholder="品名"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">カテゴリを選択</option>
          <option value="食費">食費</option>
          <option value="日用品">日用品</option>
          <option value="趣味">趣味</option>
          <option value="その他">その他</option>
        </select>

        <input
          type="number"
          placeholder="金額"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
        />

        <button className="primary-btn" onClick={handleAdd}>
          追加
        </button>
      </div>

      {/* 月選択＆合計 */}
      <div style={{ marginBottom: "8px" }}>
        <label style={{ fontSize: "14px" }}>
          表示する月：{" "}
          <input
            type="month"
            value={filterMonth}
            onChange={(e) => setFilterMonth(e.target.value)}
          />
        </label>
      </div>

      <p className="month-summary">
        この月の合計：<strong>{monthTotal}</strong> 円
      </p>

      {/* リスト部分 */}
        <div>
          <h2 style={{ marginBottom: "8px" }}>日ごとの集計</h2>

          {dailyList.length === 0 ? (
            <p style={{ fontSize: "14px", color: "#aaa" }}>
              この月にはまだ何も登録されていません
            </p>
          ) : (
            <ul style={{ paddingLeft: 0, margin: 0 }}>
              {dailyList.map(([day, items]) => {
                const dayTotal = items.reduce((sum, item) => sum + item.price, 0);
                return (
                  <li key={day} style={{ marginBottom: "16px", listStyle: "none" }}>
                    <strong style={{ fontSize: "16px" }}>
                      {day}（合計：{dayTotal}円）
                    </strong>

                    <ul style={{ paddingLeft: "20px", marginTop: "4px" }}>
                      {items.map((item) => (
                        <li key={item.id} className="item-row">
                          <span>
                            {item.name}（{item.category}） - {item.price}円
                          </span>
                          <button
                            className="delete-btn"
                            onClick={() => handleDelete(item.id)}
                          >
                            削除
                          </button>
                        </li>
                      ))}
                    </ul>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

    </div>
  );
}

export default App;
