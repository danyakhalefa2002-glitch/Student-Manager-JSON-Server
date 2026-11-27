// رابط الخادم الذي يحتوي على بيانات الطلاب
const apiURL = "https://student-manager-json-server.onrender.com/students";

// الوصول إلى المكان الذي سنعرض فيه الطلاب داخل HTML
const studentsList = document.getElementById("studentsList");

// الوصول إلى العنصر المسؤول عن عرض عدد الطلاب
const studentCount = document.getElementById("studentCount");

const studentForm = document.getElementById("studentForm");

// الوصول إلى حقل إدخال اسم الطالب
const studentName = document.getElementById("studentName");
// الوصول إلى حقل إدخال عمر الطالب
const studentAge = document.getElementById("studentAge");
// الوصول إلى حقل إدخال تخصص الطالب
const studentMajor = document.getElementById("studentMajor");
// الوصول إلى حقل إدخال علامة الطالب
const studentGrade = document.getElementById("studentGrade");

// تخزين id الطالب الذي نريد تعديل بياناته
let editingStudentId = null;

// الوصول إلى حقل البحث عن الطلاب
const searchInput = document.getElementById("searchInput");

// تخزين جميع بيانات الطلاب لاستخدامها في العرض والبحث
let allStudents = [];

// الوصول إلى زر ترتيب الطلاب حسب العلامة
const sortButton = document.getElementById("sortButton");

// الوصول إلى زر عرض الطلاب الناجحين فقط
const passedButton = document.getElementById("passedButton");

/************************************************ **************/
// دالة لعرض قائمة الطلاب داخل الصفحة
function displayStudents(students) {
  // تفريغ القائمة القديمة قبل عرض البيانات الجديدة
  studentsList.innerHTML = "";

  students.forEach((student) => {
    studentsList.innerHTML += `
    <div class="student-card">
      <div class="student-info">
        <div class="student-avatar">
          ${student.name.charAt(0).toUpperCase()}
        </div>

        <div class="student-details">
          <h3>${student.name}</h3>
          <p>${student.major}</p>
          <p>Grade: ${student.grade}</p>
        </div>
      </div>

      <span class="student-age">${student.age} years</span>

      <button
        class="delete-button"
        onclick="deleteStudent('${student.id}')"
      >
        Delete
      </button>

      <button
        class="delete-button"
        onclick="editStudent('${student.id}') "
      >
        Edit
      </button>
    </div>
  `;
  });
}
// دالة لجلب بيانات الطلاب وعرضها في الصفحة
function loadStudents() {
  // إرسال طلب إلى الخادم لجلب بيانات الطلاب باستخدام fetch()
  fetch(apiURL)
    // then() الأولى: نستقبل استجابة الخادم بعد وصولها بنجاح
    .then((response) => {
      // قراءة محتوى الاستجابة وتحويله من JSON إلى بيانات JavaScript
      // return يعيد الـ Promise الناتج حتى تتمكن then() التالية من استقبال النتيجة
      return response.json();
    })

    // then() الثانية: نستقبل بيانات الطلاب بعد انتهاء عملية التحويل
    .then((students) => {
      // حفظ قائمة الطلاب التي وصلت من الخادم في المتغير العام
      allStudents = students;

      // عرض جميع الطلاب باستخدام دالة العرض
      displayStudents(allStudents);

      // تحديث العداد لإظهار العدد الإجمالي للطلاب
      studentCount.textContent = students.length;
    });
}
// استدعاء الدالة عند فتح الصفحة
loadStudents();
/********************************************** */

// الاستماع إلى حدث إرسال النموذج
studentForm.addEventListener("submit", function (event) {
  // منع إعادة تحميل الصفحة عند إرسال النموذج
  event.preventDefault();

  // التحقق مما إذا كنا نضيف طالبًا جديدًا أم نعدّل طالبًا موجودًا
  if (editingStudentId === null) {
    const name = studentName.value;
    const age = studentAge.value;
    const major = studentMajor.value;
    // حفظ علامة الطالب وتحويلها إلى رقم
    const grade = Number(studentGrade.value);
    const newStudent = {
      name: name,
      age: age,
      major: major,
      grade: grade,
    };

    // إرسال طلب POST لإضافة الطالب إلى الخادم
    fetch(apiURL, {
      // تحديد نوع الطلب بأنه POST لإضافة بيانات جديدة
      method: "POST",
      // تحديد نوع البيانات التي نرسلها إلى الخادم
      headers: {
        "Content-Type": "application/json",
      },
      // تحويل كائن الطالب إلى JSON لإرساله إلى الخادم
      body: JSON.stringify(newStudent),
    }).then((response) => {
      if (response.ok) {
        console.log("Student added successfully!");
        //حتى نجلب البيانات الجديدة من الخادم ونعرضها مباشرة.
        loadStudents();

        // تفريغ حقول النموذج بعد نجاح إضافة الطالب
        studentForm.reset();
      }
    });
  } else {
    // تخزين البيانات الجديدة للطالب في كائن
    const updatedStudent = {
      name: studentName.value,
      age: studentAge.value,
      major: studentMajor.value,
      // حفظ علامة الطالب الجديدة وتحويلها إلى رقم
      grade: Number(studentGrade.value),
    };
    // إرسال طلب إلى الخادم لتعديل بيانات الطالب المحدد
    fetch(`${apiURL}/${editingStudentId}`, {
      // تحديد نوع الطلب بأنه PUT لتعديل بيانات الطالب
      method: "PUT",

      // تحديد نوع البيانات التي نرسلها إلى الخادم
      headers: {
        "Content-Type": "application/json",
      },

      // تحويل كائن الطالب إلى JSON لإرساله إلى الخادم
      body: JSON.stringify(updatedStudent),
    }).then((response) => {
      // التحقق من نجاح عملية التعديل
      if (response.ok) {
        // تحديث قائمة الطلاب بعد نجاح التعديل
        loadStudents();

        // تفريغ حقول النموذج
        studentForm.reset();

        // إعادة المتغير إلى null حتى يعود النموذج إلى وضع الإضافة
        editingStudentId = null;
      }
    });
  }
});

/**************************************************************/

// دالة لحذف طالب من قائمة الطلاب
function deleteStudent(id) {
  // إرسال طلب إلى الخادم لتحديد الطالب المراد حذفه باستخدام fetch()
  fetch(`${apiURL}/${id}`, {
    // تحديد نوع الطلب بأنه DELETE لحذف الطالب
    method: "DELETE",
  })
    // then(): نستقبل استجابة الخادم بعد تنفيذ طلب الحذف
    .then((response) => {
      // التحقق من نجاح عملية الحذف
      if (response.ok) {
        // تحديث قائمة الطلاب والعداد بعد نجاح الحذف
        loadStudents();
      }
    });
}

/***************************************************************************** */

// دالة لتعديل بيانات طالب
function editStudent(id) {
  // تخزين id الطالب الذي نريد تعديل بياناته
  editingStudentId = id;
  // إرسال طلب إلى الخادم لجلب بيانات الطالب المحدد باستخدام fetch()
  fetch(`${apiURL}/${id}`)
    // then(): نستقبل استجابة الخادم بعد طلب بيانات الطالب
    .then((response) => {
      // قراءة محتوى الاستجابة وتحويله من JSON إلى بيانات JavaScript
      return response.json();
    })

    // then() الثانية: نستقبل بيانات الطالب بعد انتهاء عملية التحويل
    .then((student) => {
      // هنا نضع بيانات الطالب داخل الحقول
      // وضع اسم الطالب الحالي داخل حقل الاسم
      studentName.value = student.name;
      //وضع عمر الطالب الحالي داخل حقل العمر
      studentAge.value = student.age;
      //وضع تخصص الطالب الحالي داخل حقل التخصص
      studentMajor.value = student.major;
      // عرض علامة الطالب الحالية داخل حقل العلامة
      studentGrade.value = student.grade;
    });
}

/*******************************************************************/

// الاستماع إلى حدث الكتابة داخل حقل البحث

searchInput.addEventListener("input", function () {
  // الحصول على النص الذي أدخله المستخدم وتحويله إلى أحرف صغيرة لتسهيل المطابقة
  const searchText = searchInput.value.toLowerCase();

  // البحث داخل قائمة جميع الطلاب باستخدام filter()
  const filteredStudents = allStudents.filter((student) => {
    // تحويل اسم الطالب إلى أحرف صغيرة ومقارنته بنص البحث
    // التحقق مما إذا كان اسم الطالب يحتوي على النص الذي أدخله المستخدم
    // إذا تحقق الشرط، تتم إضافة الطالب إلى قائمة نتائج البحث
    return student.name.toLowerCase().includes(searchText);
  });

  // عرض الطلاب المطابقين لنص البحث
  displayStudents(filteredStudents);
});

/********************************************************************************************/

// دالة لترتيب الطلاب حسب العلامة من الأعلى إلى الأقل
function sortStudentsByGrade() {
  // إنشاء نسخة من قائمة الطلاب حتى لا نغيّر المصفوفة الأصلية
  const sortedStudents = [...allStudents];

  // استخدام sort() لترتيب الطلاب حسب العلامة بناءً على نتيجة المقارنة بين كل طالبين
  sortedStudents.sort((a, b) => {
    // مقارنة علامة الطالب الأول بعلامة الطالب الثاني
    // نطرح علامة الطالب الأول من علامة الطالب الثاني
    // إذا كانت النتيجة سالبة فهذا يعني أن علامة الطالب الأول أكبر، فيظهر قبله
    // وبذلك نرتب الطلاب من أعلى علامة إلى أقل علامة
    return b.grade - a.grade;
  });
  // عرض قائمة الطلاب بعد ترتيبها
  displayStudents(sortedStudents);
}

// الاستماع إلى حدث الضغط على زر الترتيب
sortButton.addEventListener("click", function () {
  // استدعاء دالة ترتيب الطلاب حسب العلامة
  sortStudentsByGrade();
});

/***************************************************************/

// دالة لعرض الطلاب الناجحين فقط
function showPassedStudents() {
  const passedStudents = allStudents.filter((student) => {
    return student.grade >= 50;
  });

  if (passedStudents.length === 0) {
    // عرض رسالة عندما لا يوجد أي طالب ناجح
    studentsList.innerHTML = "<p>No passed students found.</p>";
    return;
  }

  displayStudents(passedStudents);
}

// الاستماع إلى حدث الضغط على زر عرض الناجحين
passedButton.addEventListener("click", function () {
  // استدعاء دالة عرض الطلاب الناجحين فقط
  showPassedStudents();
});
