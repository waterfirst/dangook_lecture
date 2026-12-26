# Display engineering 14-3 | Base R, no packages required
# Synthetic teaching data from docs/week03/lesson08-synthetic-dualview.csv
# Each row is one measurement, NOT a new panel.
panel <- "candidate"  # "candidate" or "reference"
angle <- -15          # -15 or -25
limit <- 5.0          # teaching threshold (%), not a product specification
measurements <- read.csv(check.names = FALSE, text = "sample,driver_angle_deg,repeat,ambient_lux,driver_white_cd_m2,passenger_leak_at_driver_cd_m2
reference,-25,1,1000,250,4
reference,-25,2,1000,251,5
reference,-25,3,1000,249,4
candidate,-25,1,1000,250,6
candidate,-25,2,1000,250,8
candidate,-25,3,1000,250,7
reference,-15,1,1000,250,6
reference,-15,2,1000,250,7
reference,-15,3,1000,250,6
candidate,-15,1,1000,250,10
candidate,-15,2,1000,250,14
candidate,-15,3,1000,250,13")
x <- subset(measurements, sample == panel & driver_angle_deg == angle)
stopifnot(nrow(x) == 3, all(x$driver_white_cd_m2 > 0))
x$leak_pct <- 100 * x$passenger_leak_at_driver_cd_m2 / x$driver_white_cd_m2
x$exceeds <- x$leak_pct > limit
print(x[, c("driver_angle_deg","repeat","leak_pct","exceeds")], row.names = FALSE)
# Use unrounded measurements for both decisions.
avg <- mean(x$leak_pct)
peak <- max(x$leak_pct)
print(data.frame(mean_pct = round(avg, 2), max_pct = round(peak, 2),
                 over_limit = sum(x$exceeds), mean_pass = avg <= limit,
                 all_pass = all(!x$exceeds)), row.names = FALSE)
# Try -25 degrees. Then check how the decision changes at a 5.6% limit.
