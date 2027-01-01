# How we change this repository

Do not push to `main`. Every change goes into `main` through a pull request.

1. Update your copy.
   ```bash
   git checkout main
   git pull
   ```
2. Make one branch for one issue. Use the branch name in the issue.
   ```bash
   git checkout -b m2-1-reports-api
   ```
3. Commit your work. Add files by name, then check `git status`.
4. Push the branch and open a pull request into `main`.
   ```bash
   git push -u origin m2-1-reports-api
   ```
   GitHub may offer a different base branch. Set the base to `main`.
5. Write `Closes #<issue number>` in the description.
6. Check that the pull request changes only your own files. Issue #1 lists who owns each file.
7. Merge with "Create a merge commit". No approval is needed. Then pull `main`.

This repository is public. Never commit `backend/config.php`, keys, passwords, matric numbers or APK files.

## Shared drive

Put files that do not belong on GitHub in the [group drive folder](https://drive.google.com/drive/folders/1idBD2uGKJNOOB-pfZxZCu84nDeSC08Tv): the APK, screenshots, videos, the report and AI conversations. The folder is private. Open the link, choose **Request access** and ask for the Editor role.

Never put the Gemini key or the database password there.
