const pool = require("./db");

async function columnExists(tableName, columnName) {
  const [rows] = await pool.query(
    `
    SELECT COLUMN_NAME
    FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = ?
      AND COLUMN_NAME = ?
    `,
    [tableName, columnName]
  );

  return rows.length > 0;
}

async function initializeDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS Users (
      Id INT AUTO_INCREMENT PRIMARY KEY,
      EmployeeId VARCHAR(50) NULL,
      Name VARCHAR(255) NOT NULL,
      Email VARCHAR(255) NOT NULL UNIQUE,
      PasswordHash VARCHAR(255) NOT NULL,
      Department VARCHAR(100) NULL,
      Designation VARCHAR(100) NULL,
      Address VARCHAR(255) NULL,
      ContactNumber VARCHAR(30) NULL,
      Role VARCHAR(30) NOT NULL DEFAULT 'EMPLOYEE',
      Status VARCHAR(30) DEFAULT 'ACTIVE',
      CoursesAssigned INT DEFAULT 0,
      Certificates INT DEFAULT 0,
      CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  if (!(await columnExists("Users", "Address"))) {
    await pool.query(`ALTER TABLE Users ADD COLUMN Address VARCHAR(255) NULL`);
  }

  if (!(await columnExists("Users", "ContactNumber"))) {
    await pool.query(`ALTER TABLE Users ADD COLUMN ContactNumber VARCHAR(30) NULL`);
  }

  if (!(await columnExists("Users", "CoursesAssigned"))) {
    await pool.query(`ALTER TABLE Users ADD COLUMN CoursesAssigned INT DEFAULT 0`);
  }

  if (!(await columnExists("Users", "Certificates"))) {
    await pool.query(`ALTER TABLE Users ADD COLUMN Certificates INT DEFAULT 0`);
  }

  await pool.query(`
    CREATE TABLE IF NOT EXISTS Courses (
      Id INT AUTO_INCREMENT PRIMARY KEY,
      Title VARCHAR(255) NOT NULL,
      Category VARCHAR(100) NOT NULL,
      Description TEXT,
      LessonsCount INT DEFAULT 0,
      Status VARCHAR(30) DEFAULT 'ACTIVE',
      InstructorId INT NULL,
      CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (InstructorId) REFERENCES Users(Id)
    )
  `);

  if (!(await columnExists("Courses", "InstructorId"))) {
    await pool.query(`ALTER TABLE Courses ADD COLUMN InstructorId INT NULL`);
  }

  await pool.query(`
    CREATE TABLE IF NOT EXISTS CourseAssignments (
      Id INT AUTO_INCREMENT PRIMARY KEY,
      UserId INT NOT NULL,
      CourseId INT NOT NULL,
      AssignedBy INT NULL,
      AssignedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      Status VARCHAR(30) DEFAULT 'PENDING',
      ProgressPercentage INT DEFAULT 0,
      CompletedAt DATETIME NULL,
      FOREIGN KEY (UserId) REFERENCES Users(Id),
      FOREIGN KEY (CourseId) REFERENCES Courses(Id)
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS Certificates (
      Id INT AUTO_INCREMENT PRIMARY KEY,
      UserId INT NOT NULL,
      CourseId INT NOT NULL,
      Title VARCHAR(255) NOT NULL,
      Status VARCHAR(30) DEFAULT 'PENDING',
      IssuedAt DATETIME NULL,
      CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (UserId) REFERENCES Users(Id),
      FOREIGN KEY (CourseId) REFERENCES Courses(Id)
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS CourseWork (
      Id INT AUTO_INCREMENT PRIMARY KEY,
      CourseId INT NOT NULL,
      InstructorId INT NOT NULL,
      Title VARCHAR(255) NOT NULL,
      Type VARCHAR(30) DEFAULT 'ASSIGNMENT',
      Description TEXT,
      DueDate DATETIME NULL,
      Status VARCHAR(30) DEFAULT 'ACTIVE',
      AttachmentName VARCHAR(255) NULL,
      AttachmentPath VARCHAR(500) NULL,
      CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (CourseId) REFERENCES Courses(Id),
      FOREIGN KEY (InstructorId) REFERENCES Users(Id)
    )
  `);

  if (!(await columnExists("CourseWork", "AttachmentName"))) {
    await pool.query(`ALTER TABLE CourseWork ADD COLUMN AttachmentName VARCHAR(255) NULL`);
  }

  if (!(await columnExists("CourseWork", "AttachmentPath"))) {
    await pool.query(`ALTER TABLE CourseWork ADD COLUMN AttachmentPath VARCHAR(500) NULL`);
  }

  await pool.query(`
    CREATE TABLE IF NOT EXISTS CourseWorkSubmissions (
      Id INT AUTO_INCREMENT PRIMARY KEY,
      WorkId INT NOT NULL,
      AssignmentId INT NOT NULL,
      StudentId INT NOT NULL,
      SubmissionText TEXT,
      Status VARCHAR(30) DEFAULT 'SUBMITTED',
      Grade VARCHAR(20) NULL,
      Feedback TEXT,
      SubmittedAt DATETIME NULL,
      ReviewedAt DATETIME NULL,
      AttachmentName VARCHAR(255) NULL,
      AttachmentPath VARCHAR(500) NULL,
      CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (WorkId) REFERENCES CourseWork(Id),
      FOREIGN KEY (AssignmentId) REFERENCES CourseAssignments(Id),
      FOREIGN KEY (StudentId) REFERENCES Users(Id)
    )
  `);

  if (!(await columnExists("CourseWorkSubmissions", "AttachmentName"))) {
    await pool.query(`ALTER TABLE CourseWorkSubmissions ADD COLUMN AttachmentName VARCHAR(255) NULL`);
  }

  if (!(await columnExists("CourseWorkSubmissions", "AttachmentPath"))) {
    await pool.query(`ALTER TABLE CourseWorkSubmissions ADD COLUMN AttachmentPath VARCHAR(500) NULL`);
  }
}

module.exports = initializeDatabase;
