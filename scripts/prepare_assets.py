# -*- coding: utf-8 -*-
"""
把 D:\\图片\\自嘲熊 中用户提供的原始素材复制到 public/assets 下的英文文件名。

设计原则：
1. 聊天截图不重绘、不压缩、不“像素化”，保持原始文件逐字节一致。
2. 建筑、背景、角色保留原始比例与透明通道。
3. 只从开屏插画中裁出两只熊的头像（不修改角色形象），用于头像和信封装饰。
4. 本脚本只负责整理素材；修改素材后重新运行即可同步。

用法（本机已带 Python + Pillow 的环境）：
    python scripts/prepare_assets.py
"""
from __future__ import annotations

import shutil
from pathlib import Path

from PIL import Image

PROJECT = Path(__file__).resolve().parent.parent
SOURCE = Path(r"D:\图片\自嘲熊")
DEST = PROJECT / "public" / "assets"

# 原始文件 -> public/assets 下的相对路径
COPY_MAP: dict[str, str] = {
    # 背景
    "素材/主页面底图.png": "backgrounds/town-base.png",
    "素材/开屏页面.png": "backgrounds/splash-scene.png",
    # 六间建筑（保持用户给定的上下层级关系，顺序见 src/data/buildings.ts）
    "素材/鼻孔鸡森林入口.png": "buildings/forest-entrance.png",
    "素材/熊熊小屋.png": "buildings/bear-house.png",
    "素材/熊熊新闻社.png": "buildings/bear-times.png",
    "素材/熊熊甜品屋.png": "buildings/bear-bakery.png",
    "素材/礼物商店.png": "buildings/gift-shop.png",
    "素材/星星邮局.png": "buildings/star-post-office.png",
    # 装饰
    "素材/圣诞轻松熊.png": "decorations/rilakkuma-santa.png",
    "素材/圣诞小白熊.png": "decorations/white-bear-santa.png",
    "素材/圣诞鼻孔鸡.png": "decorations/chicken-santa.png",
    "素材/圣诞姜饼人.png": "decorations/gingerbread.png",
    "素材/圣诞花环.png": "decorations/wreath.png",
    "素材/圣诞铃.png": "decorations/bells.png",
    "素材/圣诞帽.png": "decorations/santa-hat.png",
    "素材/mini圣诞树.png": "decorations/mini-tree.png",
    # 自嘲熊小表情
    "自嘲熊小表情/待机.png": "characters/joke-idle.png",
    "自嘲熊小表情/开心.png": "characters/joke-happy.png",
    "自嘲熊小表情/困倦.png": "characters/joke-sleepy.png",
    "自嘲熊小表情/疑问.png": "characters/joke-question.png",
    "自嘲熊小表情/汗颜.png": "characters/joke-sweat.png",
    "自嘲熊小表情/哭.png": "characters/joke-cry.png",
    # 动态表情
    "透明底/快来快来.gif": "characters/peek.gif",
    "透明底/看着你.gif": "characters/look-at-you.gif",
    "透明底/开心.gif": "characters/cheer.gif",
    "透明底/等你消息.gif": "characters/waiting.gif",
    "透明底/兴奋弹来弹去.gif": "characters/excited.gif",
    "圣诞/圣诞节快乐.gif": "characters/merry-christmas.gif",
    "圣诞/我来啦.gif": "characters/here-i-come.gif",
    "轻松熊/圣诞祝福.gif": "characters/rila-christmas.gif",
    # 真实记录：原始截图（不重绘）
    "真实记录/互道晚安01.jpg": "screenshots/goodnight-01.jpg",
    "真实记录/互道晚安02.jpg": "screenshots/goodnight-02.jpg",
    "真实记录/互道晚安03.jpg": "screenshots/goodnight-03.jpg",
    "真实记录/互道晚安04.jpg": "screenshots/goodnight-04.jpg",
    "真实记录/互道晚安05.jpg": "screenshots/goodnight-05.jpg",
    "真实记录/互道晚安06.jpg": "screenshots/goodnight-06.jpg",
    "真实记录/心情不好被安慰01.jpg": "screenshots/comfort-01.jpg",
    "真实记录/心情不好被安慰02.jpg": "screenshots/comfort-02.jpg",
    "真实记录/初识贴子.png": "screenshots/first-chat.png",
    "真实记录/相识第一年贴子.jpg": "screenshots/first-meet-post.jpg",
    "真实记录/一周年发送方的图.png": "screenshots/anniversary-sender.png",
    "真实记录/一周年接收方的图.png": "screenshots/anniversary-receiver.png",
    "真实记录/我的21岁生日礼物来自好朋熊.jpg": "screenshots/birthday-gift.jpg",
    # 聊天里出现过的原始表情包
    "真实记录/互道晚安一起睡表情包01.png": "stickers/sleep-together-01.png",
    "真实记录/互道晚安一起睡表情包02.png": "stickers/sleep-together-02.png",
    "真实记录/互道晚安熊独自睡表情包.png": "stickers/sleep-alone.png",
    "真实记录/初始聊天截图发送方 (5).png": "stickers/initial-sender.png",
    "真实记录/初识聊天截图发送方表情包.png": "stickers/first-sender-sticker.png",
    "真实记录/初识聊天截图接收方表情包.png": "stickers/first-receiver-sticker.png",
    # 文本
    "真实记录/周年信.txt": "content/anniversary-letter.txt",
}

# 从原始素材里裁出的独立小图标（不重绘角色，只裁切）
EXTRA_CROPS = {
    # 小镇底图右下角路灯下的小礼物，用作「包装好的礼物」收藏贴纸
    "stickers/gift-icon.png": ("素材/主页面底图.png", (928, 777, 1024, 873)),
    # 安慰聊天截图里的「感动到哭」表情，供站内对话使用
    "stickers/comfort-cry.png": ("真实记录/心情不好被安慰01.jpg", (200, 330, 560, 680)),
}


def copy_assets() -> None:
    missing: list[str] = []
    for source_rel, dest_rel in COPY_MAP.items():
        source = SOURCE / source_rel
        if not source.exists():
            missing.append(source_rel)
            continue
        target = DEST / dest_rel
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(source, target)

    if missing:
        raise SystemExit("以下素材未找到，请检查 D:\\图片\\自嘲熊：\n" + "\n".join(missing))


def crop_avatars() -> None:
    """从开屏插画裁出两只熊头像。仅裁切，不重绘角色。"""
    source = SOURCE / "素材" / "开屏页面.png"
    if not source.exists():
        return
    image = Image.open(source).convert("RGB")

    # 坐标基于原图 941 x 1672。左右各取一个正方形头像。
    crops = {
        "characters/avatar-left.png": (238, 1004, 502, 1268),
        "characters/avatar-right.png": (450, 982, 714, 1246),
    }
    target_dir = DEST / "characters"
    target_dir.mkdir(parents=True, exist_ok=True)
    for rel, box in crops.items():
        avatar = image.crop(box).resize((256, 256), Image.Resampling.LANCZOS)
        avatar.save(DEST / rel, optimize=True)

    # 双熊合照头像：从开屏插画底部裁出，用于最终信封装饰。
    pair_box = (200, 930, 800, 1400)
    pair = image.crop(pair_box)
    pair.save(DEST / "characters/bear-pair.png", optimize=True)


def crop_chat_sticker() -> None:
    """从原始插画 / 截图里裁出站内用的小图标（只裁切，不重绘）。"""
    for dest_rel, (source_rel, box) in EXTRA_CROPS.items():
        source = SOURCE / source_rel
        if not source.exists():
            continue
        image = Image.open(source).convert("RGB")
        target = DEST / dest_rel
        target.parent.mkdir(parents=True, exist_ok=True)
        image.crop(box).save(target, optimize=True)


def copy_ui_icons() -> None:
    icon = SOURCE / "自嘲熊小表情" / "待机.png"
    if icon.exists():
        target = DEST / "ui" / "favicon.png"
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(icon, target)


def main() -> None:
    DEST.mkdir(parents=True, exist_ok=True)
    copy_assets()
    crop_avatars()
    crop_chat_sticker()
    copy_ui_icons()
    print(f"已同步 {len(COPY_MAP)} 个素材文件到 {DEST}")


if __name__ == "__main__":
    main()
