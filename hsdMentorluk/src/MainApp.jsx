import React, { useState } from "react";
import * as XLSX from "xlsx";
import "./css/MainApp.css";

function MainApp() {
  const [mentors, setMentors] = useState([]);
  const [students, setStudents] = useState([]);
  const [pairs, setPairs] = useState([]);

  // Excel yükleme ve başlık temizleme
  const handleFileUpload = (e, type) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const data = new Uint8Array(event.target.result);
      const workbook = XLSX.read(data, { type: "array" });
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];

      // Başlıkları normalize et (BOM, boşluk temizleme)
      const jsonData = XLSX.utils.sheet_to_json(sheet, { defval: "" }).map((row) => {
        const cleanRow = {};
        Object.keys(row).forEach((key) => {
          const cleanKey = key.trim().replace(/^\uFEFF/, "");
          cleanRow[cleanKey] = row[key];
        });
        return cleanRow;
      });

      if (type === "mentor") setMentors(jsonData);
      if (type === "student") setStudents(jsonData);
    };
    reader.readAsArrayBuffer(file);
  };

  // Eşleştirme
  const handleMatch = () => {
    const matches = [];

    // Mentorleri bölüm bazında grupla
    const mentorsByDept = {};
    mentors.forEach((m) => {
      if (!mentorsByDept[m.Bölüm]) mentorsByDept[m.Bölüm] = [];
      mentorsByDept[m.Bölüm].push(m.İsim || "Boş");
    });

    // Öğrencileri bölüm bazında grupla
    const studentsByDept = {};
    students.forEach((s) => {
      if (!studentsByDept[s.Bölüm]) studentsByDept[s.Bölüm] = [];
      studentsByDept[s.Bölüm].push(s.İsim || "Boş");
    });

    // Eşleştirme işlemi
    Object.keys(studentsByDept).forEach((dept) => {
      const studentList = studentsByDept[dept];
      const mentorList = mentorsByDept[dept] || ["Boş"];
      const shuffledStudents = [...studentList].sort(() => Math.random() - 0.5);

      shuffledStudents.forEach((student, i) => {
        const mentor = mentorList[i % mentorList.length] || "Boş";
        matches.push({ Bölüm: dept, Mentor: mentor, Öğrenci: student });
      });
    });

    setPairs(matches);
  };

  // Excel olarak indirme
  const downloadExcel = () => {
    if (pairs.length === 0) return;
    const worksheet = XLSX.utils.json_to_sheet(pairs);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Eşleşmeler");
    XLSX.writeFile(workbook, "Eslesmeler.xlsx");
  };

  return (
    <div className="main-app">
      <div className="upload-section">
        <div>
          <h3>Mentor Listesi Yükle</h3>
          <input type="file" accept=".xlsx, .xls" onChange={(e) => handleFileUpload(e, "mentor")} />
        </div>

        <div>
          <h3>Öğrenci Listesi Yükle</h3>
          <input type="file" accept=".xlsx, .xls" onChange={(e) => handleFileUpload(e, "student")} />
        </div>
      </div>

      <button onClick={handleMatch}>Eşleştir</button>
      <button onClick={downloadExcel}>Excel Olarak İndir</button>

      <div className="result-section">
        <h3>Eşleşmeler</h3>
        <table>
          <thead>
            <tr>
              <th>Bölüm</th>
              <th>Mentor</th>
              <th>Öğrenci</th>
            </tr>
          </thead>
          <tbody>
            {pairs.map((pair, index) => (
              <tr key={index}>
                <td>{pair.Bölüm}</td>
                <td>{pair.Mentor}</td>
                <td>{pair.Öğrenci}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default MainApp;
