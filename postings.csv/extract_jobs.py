import csv
csv.field_size_limit(2**31 - 1)

with open("postings.csv", newline="", encoding="utf-8") as f, \
     open("jobs_kecil.csv", "w", newline="", encoding="utf-8") as out:
    r = csv.DictReader(f)
    w = csv.writer(out)
    w.writerow(["job_id", "title", "company_name"])
    for row in r:
        w.writerow([row["job_id"], row["title"], row["company_name"]])