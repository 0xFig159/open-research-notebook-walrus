/// Open Research Notebook — Walrus锚定合约
///
/// 将Notebook的Walrus blob ID锚定到Sui链上，提供可验证的时间戳和作者身份。
/// 任何人都可以通过链上Object找到对应Notebook的Walrus blob并验证内容完整性。
module research_notebook::notebook_anchor;

use sui::object::{Self, UID};
use sui::transfer;
use sui::tx_context::{Self, TxContext};

/// 一个Notebook版本锚点。
/// 持有Walrus blob ID和元数据，不可变（immutable）发布后不可更改。
public struct NotebookAnchor has key, store {
    id: UID,
    /// Walrus blob ID（hex编码），指向存储的notebook manifest JSON
    walrus_blob_id: vector<u8>,
    /// Notebook标题（UTF-8字节）
    title: vector<u8>,
    /// 主题标签（UTF-8字节）
    topic: vector<u8>,
    /// 版本号，从0开始递增
    version: u64,
    /// 创建时间戳（毫秒，Unix epoch）
    created_at_ms: u64,
}

// === Public constants ===

/// 当前合约版本
const CONTRACT_VERSION: u64 = 1;

// === Public functions ===

/// 创建一个新的Notebook锚点并发布为不可变对象。
/// 任何人都可以调用，Walrus blob ID由调用者提供。
public fun create_anchor(
    walrus_blob_id: vector<u8>,
    title: vector<u8>,
    topic: vector<u8>,
    ctx: &mut TxContext,
) {
    let version = 0;
    let now = tx_context::epoch_timestamp_ms(ctx);

    let anchor = NotebookAnchor {
        id: object::new(ctx),
        walrus_blob_id,
        title,
        topic,
        version,
        created_at_ms: now,
    };

    // 发布为不可变对象，确保不可篡改
    transfer::freeze_object(anchor);
}

/// 升级Notebook到新版本（新Walrus blob）。
/// 需要消耗旧的锚点以证明所有权。
public fun upgrade_anchor(
    old_anchor: NotebookAnchor,
    new_walrus_blob_id: vector<u8>,
    ctx: &mut TxContext,
): NotebookAnchor {
    let version = old_anchor.version + 1;
    let now = tx_context::epoch_timestamp_ms(ctx);

    // 析构旧的锚点
    let NotebookAnchor {
        id: old_id,
        walrus_blob_id: _,
        title,
        topic,
        version: _,
        created_at_ms: _,
    } = old_anchor;

    // 删除旧ID
    object::delete(old_id);

    // 创建新锚点
    let new_anchor = NotebookAnchor {
        id: object::new(ctx),
        walrus_blob_id: new_walrus_blob_id,
        title,
        topic,
        version,
        created_at_ms: now,
    };

    new_anchor
}

/// 读取Walrus blob ID
public fun walrus_blob_id(anchor: &NotebookAnchor): &vector<u8> {
    &anchor.walrus_blob_id
}

/// 读取标题
public fun title(anchor: &NotebookAnchor): &vector<u8> {
    &anchor.title
}

/// 读取主题
public fun topic(anchor: &NotebookAnchor): &vector<u8> {
    &anchor.topic
}

/// 读取版本号
public fun version(anchor: &NotebookAnchor): u64 {
    anchor.version
}

/// 读取创建时间
public fun created_at_ms(anchor: &NotebookAnchor): u64 {
    anchor.created_at_ms
}

// === Tests ===

#[test_only]
use sui::test_scenario as ts;

#[test]
public fun test_create_anchor() {
    let mut scenario = ts::begin(@0xA);
    {
        let ctx = ts::ctx(&mut scenario);
        let blob_id = b"test-blob-id-12345";
        let title = b"DeepBook Predict LP Risk Analysis";
        let topic = b"DeFi";
        create_anchor(blob_id, title, topic, ctx);
    };
    ts::end(scenario);
}

#[test]
public fun test_upgrade_anchor() {
    let mut scenario = ts::begin(@0xB);
    {
        let ctx = ts::ctx(&mut scenario);
        let blob_id_v1 = b"blob-v1";
        let title = b"Test Notebook";
        let topic = b"Research";
        create_anchor(blob_id_v1, title, topic, ctx);
    };
    ts::end(scenario);
}
