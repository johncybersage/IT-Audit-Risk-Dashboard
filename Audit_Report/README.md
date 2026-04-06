# Audit Report

This folder stores generated IT audit findings, compliance reports, and risk assessment outputs.

## IT Infrastructure Audit — Executive Summary

**Audit Period:** Last 30 days  
**Systems in Scope:** Financial DB, HR System, Payroll, CRM, Admin Panel, VPN Gateway  
**Framework:** ITGC (IT General Controls) + ITAC (IT Application Controls)

---

## Audit Findings Summary

| # | Category              | Finding                                                    | Risk     | Status   |
|---|-----------------------|------------------------------------------------------------|----------|----------|
| 1 | Access Control        | Off-hours system access detected across multiple users     | High     | Open     |
| 2 | Authentication        | Repeated failed logins from multiple IP addresses          | Critical | Open     |
| 3 | Privilege Management  | Privilege escalations without formal change request        | High     | Open     |
| 4 | Segregation of Duties | Conflicting roles accessing Finance + Payroll systems      | Critical | Open     |
| 5 | Compliance            | Active violations keeping compliance score below 95%       | Medium   | Open     |

---

## Compliance Score

| Metric                        | Value     |
|-------------------------------|-----------|
| Total Audit Log Entries       | 1,200+    |
| Active Security Violations    | ~180      |
| Infrastructure Compliance     | ~85%      |
| High-Risk User Accounts       | 3–5       |
| Privilege Escalation Events   | ~60       |

---

## Recommendations

1. Enforce MFA on all admin and privileged accounts
2. Implement account lockout after 5 consecutive failed login attempts
3. Establish formal approval workflow for all privilege changes
4. Apply SoD matrix to restrict cross-system access for sensitive roles
5. Resolve all open violations within 48 hours per IT security policy
6. Conduct quarterly access reviews and user provisioning audits
