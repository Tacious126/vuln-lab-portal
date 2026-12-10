// A tiny practice wordlist. Real attackers use lists with millions of entries
// (rockyou.txt has about 14 million) plus rules that add numbers, symbols,
// seasons and years. The last few entries mimic a "targeted" list built from
// the company name, which is a very common real-world technique.
const COMMON = `123456 password 12345678 qwerty 123456789 12345 1234 111111 1234567 dragon
123123 baseball abc123 football monkey letmein 696969 shadow master 666666
qwertyuiop 123321 mustang 1234567890 michael 654321 superman 1qaz2wsx 7777777 121212
000000 qazwsx 123qwe killer trustno1 jordan jennifer zxcvbnm asdfgh hunter
buster soccer harley batman andrew tigger sunshine iloveyou 2000 charlie
robert thomas hockey ranger daniel starwars klaster 112233 george computer
michelle jessica pepper 1111 zxcvbn 555555 11111111 131313 freedom 777777
pass maggie 159753 aaaaaa ginger princess joshua cheese amanda summer
love ashley nicole chelsea biteme matthew access yankees 987654321 dallas
austin thunder taylor matrix minecraft william corvette hello martin heather
secret merlin diamond 1234qwer gfhjkm hammer silver 222222 88888888 anthony
justin test bailey q1w2e3r4t5 patrick internet scooter orange 11111 golfer
password1 Password1 Password123 Welcome1 welcome123 Winter2023 Spring2024
Summer2023 Summer2024 Fall2024 Winter2024 Summer2025 changeme admin admin123
root toor qwerty123 iloveyou1 football1 baseball1 monkey123 letmein1`;

const TARGETED = `northwind Northwind northwind123 Northwind1 northwind1 Northwind2024
logistics logistics1 dispatch dispatch1 fleet123 trucking1`;

export const WORDLIST = [...COMMON.split(/\s+/), ...TARGETED.split(/\s+/)].filter(Boolean);
