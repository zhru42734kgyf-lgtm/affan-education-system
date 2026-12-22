# Affan Education System: roadmap

Maqsad: teacher jo data copy aur paper par likhte hain, woh sab website par likh sakein. Har teacher ka apna panel ho aur har student ka poora record ek jagah mile.

## Milestone 1: Website aur teacher panel ka design (ban gaya)

- Home page, class chunne ki jagah ke saath
- Students: list, search, details, add, badalna, hatana
- Hazri: Present, Absent, Leave
- Sab kuch sample data par chalta hai aur refresh par reset hota hai

## Milestone 2: Teacher login

- Har teacher ka apna account, sirf school ke invite se
- Do role: **teacher** (sirf apni class) aur **admin** (poora school)
- Bina login ke panel na khule

Login pehle isliye hai ke bachchon ki details kabhi bina password ke online na hon.

## Milestone 3: Data hamesha ke liye save ho

- Database: classes, teachers, students, hazri
- `src/lib/school-store.tsx` ki jagah asli data; screens wahi rahengi
- Server par check ke teacher sirf apni class ka data dekhe aur badle
- Demo notice hatana. Iske baad asli data likhna shuru ho sakta hai

## Milestone 4: Admin ka panel

- Classes aur teachers add karna, teacher ko class dena
- Poore school ki aaj ki hazri ek nazar mein
- Student ko agli class mein bhejna

## Milestone 5: Marks aur result

- Test aur exam banana, subject ke hisab se marks likhna
- Har student ka result card, print ke liye

## Milestone 6: Fees

- Har mahine ki fees: jama ya baaki
- Baaki fees ki list aur raseed

## Milestone 7: Homework, reports aur backup

- Roz ka homework aur class work likhna
- Mahine ki hazri report, print aur Excel (CSV) download
- Purani list Excel se ek saath upload karna

## School se poochhne wali baatein

- Kitni classes aur sections hain? (abhi Class 1 se 8 maani hain)
- Chhutti ka din kaun sa hai? (abhi Sunday maana hai)
- Kya ek teacher ke paas ek se zyada classes hoti hain?
- Student ki aur kaun si details chahiye?
