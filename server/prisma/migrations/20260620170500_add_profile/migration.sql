-- CreateTable
CREATE TABLE "Profile" (
    "id" INTEGER NOT NULL PRIMARY KEY DEFAULT 1,
    "resumeText" TEXT,
    "skills" TEXT,
    "targetRoles" TEXT,
    "targetSalary" TEXT,
    "dealBreakers" TEXT,
    "updatedAt" DATETIME NOT NULL
);
