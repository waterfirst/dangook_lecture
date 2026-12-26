"""14-3 실습. CSV와 같은 폴더에서 python 14-3-portfolio.py --ask 실행. Python 3.9 이상."""
import argparse
import csv
import math
from collections import defaultdict
from pathlib import Path
from statistics import mean, stdev

NAME = 'lesson08-synthetic-dualview.csv'
HERE = Path(__file__).resolve().parent
DEFAULT = next((p for p in [Path(NAME), HERE/NAME, HERE.parent/'docs/week03'/NAME]
                if p.is_file()), HERE/NAME)
FIELDS = ['sample', 'driver_angle_deg', 'repeat', 'ambient_lux',
          'driver_white_cd_m2', 'passenger_leak_at_driver_cd_m2']


def read_data(path):
    # 같은 시료라도 관측각이나 조도가 달라지면 별도 조건이다.
    groups = defaultdict(dict)
    with path.open(encoding='utf-8-sig', newline='') as file:
        reader = csv.DictReader(file)
        if reader.fieldnames != FIELDS:
            raise ValueError('수업 CSV 열 이름과 순서를 확인하세요.')
        for i, row in enumerate(reader, 2):
            try:
                sample, angle, rep, lux, white, leak = (row[k] for k in FIELDS)
                angle, rep, lux = float(angle), int(rep), float(lux)
                white, leak = float(white), float(leak)
                if None in row or sample not in ('candidate', 'reference') or rep < 1:
                    raise ValueError
                if not all(map(math.isfinite, (angle, lux, white, leak))):
                    raise ValueError
                if white <= 0 or leak < 0 or lux < 0:
                    raise ValueError
                group = groups[sample, angle, lux]
                if rep in group:
                    raise ValueError
                group[rep] = leak * 100 / white
                if not math.isfinite(group[rep]):
                    raise ValueError
            except (TypeError, ValueError):
                raise ValueError(f'{i}행의 결측·단위·백색 휘도·반복 번호 중복을 확인하세요.') from None
    if not groups:
        raise ValueError('측정 행이 없습니다.')
    return groups


def analyze(groups, limit, rule, out):
    writer = csv.writer(out)
    writer.writerow(['sample', 'angle_deg', 'lux', 'n', 'mean_pct', 'max_pct',
                     'sample_sd_pp', 'over_count', 'over_repeats', 'candidate_minus_ref_pp',
                     'limit_pct', 'rule', 'decision'])
    for (sample, angle, lux), rows in sorted(groups.items()):
        values = list(rows.values())
        avg, worst = mean(values), max(values)
        sd = f'{stdev(values):.2f}' if len(values) > 1 else ''
        over = [str(i) for i, v in sorted(rows.items()) if v > limit]
        ref = groups.get(('reference', angle, lux))
        delta = f'{avg - mean(ref.values()):+.2f}' if sample == 'candidate' and ref else ''
        decision = '보류' if (worst if rule == 'each' else avg) > limit else '통과'
        writer.writerow([sample, angle, lux, len(rows), f'{avg:.2f}', f'{worst:.2f}',
                         sd, len(over), ' '.join(over), delta, limit, rule, decision])
        print(f'{sample} {angle:g}° {lux:g} lx | 평균 {avg:.2f}% 최대 {worst:.2f}% '
              f'표준편차 {sd or "계산 불가"} %p | 초과 {len(over)}/{len(rows)}회 '
              f'({", ".join(over) or "없음"}) | {decision}')
        if delta:
            print(f'  동일 각도·조도에서 후보 평균 − 기준 평균 = {delta} %p')
    for lux in sorted({k[2] for k in groups}):
        a, b = (groups.get(('candidate', deg, lux)) for deg in [-25, -15])
        if a and b:
            print(f'{lux:g} lx 후보 −25° → −15° 평균 변화 {mean(b.values())-mean(a.values()):+.2f} %p')
    print('반복 측정 횟수로 양산 수율을 추정할 수 없습니다. 지그 영점과 독립 패널 수를 확인하세요.')


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('csv', nargs='?', type=Path, default=DEFAULT)
    p.add_argument('--limit', type=float, default=5.0)
    p.add_argument('--rule', choices=['each', 'mean'], default='each')
    p.add_argument('--ask', action='store_true')
    args = p.parse_args()
    try:
        groups = read_data(args.csv)
        if args.ask:
            if input('같은 시료를 반복 측정한 자료인가요? (y/n) ').strip().lower() != 'y':
                raise ValueError('시료 ID와 반복 측정 단위를 먼저 확인하세요.')
            if input('분모는 같은 행의 운전석 백색 휘도가 맞나요? (y/n) ').strip().lower() != 'y':
                raise ValueError('측정 정의를 확인한 뒤 계산하세요.')
            args.rule = input('매회 기준(each) 또는 평균 기준(mean)? ').strip()
            args.limit = float(input('상한(%, 같은 값 허용)은 얼마인가요? '))
        if args.rule not in ('mean', 'each') or not math.isfinite(args.limit) or args.limit < 0:
            raise ValueError('판정 규칙 또는 상한이 올바르지 않습니다.')
        target = args.csv.with_name(f'dualview-{args.rule}-{args.limit:g}.csv')
        if target.resolve() == args.csv.resolve():
            raise ValueError('입력과 출력 파일 이름을 구분하세요.')
        with target.open('w', newline='', encoding='utf-8-sig') as output:
            analyze(groups, args.limit, args.rule, output)
        print('저장한 요약표', target)
    except (OSError, ValueError) as error:
        p.error(str(error))
