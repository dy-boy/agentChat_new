#!/usr/bin/env python3
"""
前端启动脚本
"""

import os
import sys
import subprocess
import time
from pathlib import Path

def print_banner():
    """打印启动横幅"""
    banner = """
    ╔══════════════════════════════════════════════════════════════╗
    ║                🎨 AutoGen Chat 前端启动                      ║
    ║                                                              ║
    ║  React + TypeScript + Ant Design X + Tailwind CSS           ║
    ║  炫酷的现代化界面设计                                         ║
    ║                                                              ║
    ╚══════════════════════════════════════════════════════════════╝
    """
    print(banner)

def check_node():
    """检查 Node.js 是否安装"""
    try:
        result = subprocess.run(['node', '--version'], capture_output=True, text=True)
        if result.returncode == 0:
            version = result.stdout.strip()
            print(f"✅ Node.js 版本: {version}")
            return True
        else:
            print("❌ Node.js 未安装")
            return False
    except FileNotFoundError:
        print("❌ Node.js 未安装")
        return False

def check_npm():
    """检查 npm 是否安装"""
    try:
        result = subprocess.run(['npm', '--version'], capture_output=True, text=True)
        if result.returncode == 0:
            version = result.stdout.strip()
            print(f"✅ npm 版本: {version}")
            return True
        else:
            print("❌ npm 未安装")
            return False
    except FileNotFoundError:
        print("❌ npm 未安装")
        return False

def install_dependencies():
    """安装依赖"""
    print("\n📦 安装前端依赖...")
    
    if not Path("package.json").exists():
        print("❌ package.json 文件不存在")
        return False
    
    try:
        # 使用 npm install
        result = subprocess.run(['npm', 'install'], check=True)
        print("✅ 依赖安装完成")
        return True
    except subprocess.CalledProcessError as e:
        print(f"❌ 依赖安装失败: {e}")
        return False

def start_dev_server():
    """启动开发服务器"""
    print("\n🚀 启动前端开发服务器...")
    print("📱 前端地址: http://localhost:3000")
    print("🔗 确保后端服务运行在: http://localhost:8000")
    print("-" * 60)
    
    try:
        # 启动开发服务器
        subprocess.run(['npm', 'run', 'dev'], check=True)
    except subprocess.CalledProcessError as e:
        print(f"❌ 启动失败: {e}")
        return False
    except KeyboardInterrupt:
        print("\n🛑 前端服务已停止")
        return True

def main():
    """主函数"""
    print_banner()
    
    # 检查环境
    if not check_node():
        print("\n❌ 请先安装 Node.js: https://nodejs.org/")
        return
    
    if not check_npm():
        print("\n❌ 请先安装 npm")
        return
    
    # 检查是否已安装依赖
    if not Path("node_modules").exists():
        if not install_dependencies():
            print("\n❌ 依赖安装失败，请手动运行: npm install")
            return
    else:
        print("✅ 依赖已安装")
    
    print("\n" + "="*60)
    print("🎉 环境检查完成，准备启动前端服务")
    print("💡 提示:")
    print("- 前端将运行在 http://localhost:3000")
    print("- 请确保后端服务运行在 http://localhost:8000")
    print("- 按 Ctrl+C 停止服务")
    print("="*60)
    
    # 等待用户确认
    input("\n按 Enter 键启动前端服务...")
    
    # 启动开发服务器
    start_dev_server()

if __name__ == "__main__":
    main()
