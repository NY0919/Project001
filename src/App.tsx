import { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [joinDate, setJoinDate] = useState<string>('');
  const [result, setResult] = useState<{
    years: number;
    months: number;
    days: number;
    leaveDays: number;
  } | null>(null);

  useEffect(() => {
    if (!joinDate) {
      setResult(null);
      return;
    }

    const calculate = () => {
      const start = new Date(joinDate);
      const today = new Date();
      
      if (start > today) {
        setResult(null);
        return;
      }

      // 근속 기간 계산
      let years = today.getFullYear() - start.getFullYear();
      let months = today.getMonth() - start.getMonth();
      let days = today.getDate() - start.getDate();

      if (days < 0) {
        months -= 1;
        const prevMonth = new Date(today.getFullYear(), today.getMonth(), 0);
        days += prevMonth.getDate();
      }

      if (months < 0) {
        years -= 1;
        months += 12;
      }

      // 연차 개수 계산 (근로기준법 제60조)
      let leaveDays = 0;
      const totalMonths = (today.getFullYear() - start.getFullYear()) * 12 + (today.getMonth() - start.getMonth());
      const isFullDayPassed = today.getDate() >= start.getDate();
      const actualMonths = isFullDayPassed ? totalMonths : totalMonths - 1;

      if (years < 1) {
        // 1년 미만: 1개월 개근 시 1일 (최대 11일)
        leaveDays = Math.max(0, actualMonths);
        if (leaveDays > 11) leaveDays = 11;
      } else {
        // 1년 이상: 기본 15일 + 가산 연차
        // 가산 연차: 3년 이상 근속 시 매 2년마다 1일 추가
        leaveDays = 15 + Math.floor((years - 1) / 2);
        if (leaveDays > 25) leaveDays = 25;
      }

      setResult({ years, months, days, leaveDays });
    };

    calculate();
  }, [joinDate]);

  return (
    <div className="container">
      <div className="card">
        <h1>연차 계산기 📅</h1>
        <p className="subtitle">입사일을 선택하면 오늘 기준 연차를 계산해 드립니다.</p>
        
        <div className="input-group">
          <label htmlFor="join-date">입사일</label>
          <input
            type="date"
            id="join-date"
            value={joinDate}
            onChange={(e) => setJoinDate(e.target.value)}
          />
        </div>

        {result && (
          <div className="result-area">
            <div className="result-item">
              <span className="label">근속 기간</span>
              <span className="value">
                {result.years > 0 && `${result.years}년 `}
                {result.months > 0 && `${result.months}개월 `}
                {result.days >= 0 && `${result.days}일`}
              </span>
            </div>
            <div className="result-item highlighted">
              <span className="label">발생 연차</span>
              <span className="value">{result.leaveDays}일</span>
            </div>
          </div>
        )}

        <div className="info-box">
          <h3>📌 계산 기준 (근로기준법)</h3>
          <ul>
            <li><strong>1년 미만:</strong> 1개월 개근 시 1일 발생 (최대 11일)</li>
            <li><strong>1년 이상:</strong> 기본 15일 발생</li>
            <li><strong>3년 이상:</strong> 이후 매 2년마다 1일씩 가산 (최대 25일)</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default App;
