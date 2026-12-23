// ========================================================
// 🌿 베베숲(Bebesup) 스마트스토어 전용 답글 & 실시간 분석 올인원 v9
// - 상품군별 미답글 칭찬 리뷰를 골라 일괄 답글 작성창을 엽니다.
// - [📊 실시간 AI 분석]: 엑셀 다운 없이 스마트스토어 리뷰 실시간 전수 분석 & 리포트 모달 팝업 & CSV 원클릭 저장
// - 정책/멤버십/쿠폰/서비스 불만 전수 차단
// - 스킨케어/성분 민감 키워드(아토피 등) 차단
// - 먼지/오염/위생 불만 차단
// ========================================================

// ========================================================
(function initBebesupHelper() {
    if (document.getElementById("bebesup-helper-panel")) {
        document.getElementById("bebesup-helper-panel").remove();
    }

    const sleep = (ms) => new Promise(r => setTimeout(r, ms));

    // 1. 상단 배치 & 우측 정렬 앵커 고정 컨트롤 바 생성
    const panel = document.createElement("div");
    panel.id = "bebesup-helper-panel";
    panel.style.cssText = `
        position: fixed;
        top: 12px;
        right: 220px;
        z-index: 99999999;
        background: #ffffff;
        border: 2px solid #00b050;
        padding: 5px 12px;
        border-radius: 30px;
        box-shadow: 0 4px 18px rgba(0, 176, 80, 0.3);
        display: flex;
        align-items: center;
        gap: 8px;
        font-family: -apple-system, BlinkMacSystemFont, "Malgun Gothic", sans-serif;
        cursor: grab;
        user-select: none;
        transition: all 0.2s ease;
    `;

    panel.innerHTML = `
        <div id="bebesup-drag-handle" style="display:flex; align-items:center; gap:5px; cursor:move;">
            <span style="font-size:15px;">🌿</span>
            <span style="font-weight:bold; color:#00b050; font-size:12px; white-space:nowrap;">
                베베숲 AI
            </span>
            <span id="bebesup-patch-badge" style="font-size:10px; color:#666; background:#f1f5f9; padding:1px 6px; border-radius:10px; font-weight:normal;" title="GitHub 실시간 핫패치 연결됨">
                v2.8.38 (답글 선별·전라인 공통 보완)
            </span>
            <button id="bebesup-update-check-btn" title="깃허브에서 최신 패치를 즉시 확인하고 동기화합니다." style="background:none; border:none; cursor:pointer; font-size:11px; padding:0 2px;" onclick="window.__BEBESUP_FORCE_UPDATE__ && window.__BEBESUP_FORCE_UPDATE__()">🔄</button>
        </div>

        <div id="bebesup-controls" style="display:flex; align-items:center; gap:8px;">
            <select id="bebesup-target-cat" style="font-size:11px; padding:3px 7px; border-radius:15px; border:1px solid #ccc; outline:none; font-weight:bold;">
                <option value="WIPES">🌿 전라인 공통 (물티슈)</option>
                <option value="SKINCARE">💧 스킨케어</option>
                <option value="DETERGENT">🫧 세제</option>
            </select>

            <select id="bebesup-run-mode" style="font-size:11px; padding:3px 7px; border-radius:15px; border:1.5px solid #00b050; color:#00692f; outline:none; font-weight:bold; background:#f0fdf4;">
                <option value="AUTO_ALL" selected>🚀 검수 목록 자동 등록·반복</option>
                <option value="REVIEW_CURRENT">현재 검색 리뷰 검수</option>
                <option value="IMPORT_REVIEWED">기존 검수 파일 연결</option>
                <option value="MANUAL_DRAFT">👀 답글 미리보기 (등록 안 함)</option>
            </select>

            <button id="bebesup-reviewed-clear" type="button" hidden title="저장된 검수 목록을 삭제합니다.">목록 해제</button>
            <input id="bebesup-reviewed-file" type="file" accept=".json,application/json" hidden>

            <button id="bebesup-run-btn" style="background:#00b050; color:white; border:none; padding:6px 14px; border-radius:20px; font-size:11px; font-weight:bold; cursor:pointer; transition:all 0.2s; white-space:nowrap;">
                ▶ 자동 등록 시작
            </button>

            <!-- 📊 실시간 AI 분석 대시보드 버튼 -->
            <button id="bebesup-analyze-btn" title="엑셀 다운 없이 현재 스마트스토어의 리뷰를 실시간으로 전수 분석합니다." style="background:linear-gradient(135deg, #1976d2, #0288d1); color:white; border:none; padding:6px 13px; border-radius:20px; font-size:11px; font-weight:bold; cursor:pointer; transition:all 0.2s; white-space:nowrap; box-shadow:0 2px 8px rgba(25,118,210,0.35);">
                📊 실시간 AI 분석
            </button>
        </div>

        <button id="bebesup-min-btn" style="background:none; border:none; color:#888; font-size:13px; cursor:pointer; padding:0 3px; font-weight:bold;" title="최소화/펼치기">─</button>
    `;

    document.body.appendChild(panel);

    // 2. 우측 기준 유지 드래그 이동 기능
    let isDragging = false;
    let startX, startY, startRight, startTop;

    panel.addEventListener("mousedown", (e) => {
        if (e.target.tagName === "SELECT" || e.target.tagName === "BUTTON") return;
        isDragging = true;
        panel.style.cursor = "grabbing";
        const rect = panel.getBoundingClientRect();
        startX = e.clientX;
        startY = e.clientY;
        startRight = window.innerWidth - rect.right;
        startTop = rect.top;
        panel.style.left = "auto";
        panel.style.bottom = "auto";
    });

    document.addEventListener("mousemove", (e) => {
        if (!isDragging) return;
        const currentRight = startRight - (e.clientX - startX);
        const currentTop = startTop + (e.clientY - startY);
        panel.style.right = Math.max(10, currentRight) + "px";
        panel.style.top = Math.max(5, currentTop) + "px";
    });

    document.addEventListener("mouseup", () => {
        isDragging = false;
        panel.style.cursor = "grab";
    });

    // 3. 우측 정렬 유지 최소화/확장 토글
    const minBtn = panel.querySelector("#bebesup-min-btn");
    const controls = panel.querySelector("#bebesup-controls");
    let isMinimized = false;
    minBtn.onclick = () => {
        isMinimized = !isMinimized;
        controls.style.display = isMinimized ? "none" : "flex";
        minBtn.innerText = isMinimized ? "➕" : "─";
    };

    // ========================================================
    // 📊 실시간 AI 리뷰 분석 엔진 (NLP Rule Engine & Dashboard)
    // ========================================================

    // ========================================================
    // 🔍 스마트스토어 리뷰 테이블 & 행(Row) 탐색 듀얼 엔진
    // 1순위: ag-Grid DOM & API
    // 2순위: 스마트스토어 리뷰 전용 HTML Table (상단 검색창 표와 엄격 분리)
    // ========================================================
    function getRenderedGridColumns(grid) {
        const columns = new Map();
        for (const header of grid.querySelectorAll(".ag-header-cell[col-id], [role='columnheader'][col-id]")) {
            const label = (header.querySelector(".ag-header-cell-text")?.textContent || header.innerText || "").replace(/\s+/g, "");
            columns.set(label, header.getAttribute("col-id"));
        }
        return columns;
    }

    function findReviewTableInfo() {
        const docs = [document];
        try {
            const iframes = document.querySelectorAll("iframe, frame");
            for (let i = 0; i < iframes.length; i++) {
                try {
                    const fDoc = iframes[i].contentDocument || iframes[i].contentWindow?.document;
                    if (fDoc && !docs.includes(fDoc)) docs.push(fDoc);
                } catch(e) {}
            }
        } catch(e) {}

        for (const doc of docs) {
            // 1. ag-grid 탐색
            for (const grid of doc.querySelectorAll(".ag-root-wrapper")) {
                const columns = getRenderedGridColumns(grid);
                if (!["상품명", "리뷰글번호", "답글여부"].every(label => columns.has(label)) ||
                    !["리뷰내용", "리뷰상세내용"].some(label => columns.has(label)) ||
                    !["구매자평점", "평점", "별점"].some(label => columns.has(label))) continue;

                const partsByRow = getRenderedGridRows(grid);
                if (partsByRow.size > 0) {
                    return { doc, type: "AG_GRID", table: grid, rows: [...partsByRow.keys()], columns, partsByRow };
                }
            }

            // 2. 스마트스토어 리뷰 전용 HTML Table 탐색
            // (상단 검색창 표와 엄격히 구분: '리뷰내용', '리뷰글번호', '답글여부' 컬럼을 반드시 포함)
            const tables = Array.from(doc.querySelectorAll("table"));
            const reviewTable = tables.find(t => {
                const txt = (t.innerText || "").replace(/\s+/g, " ");
                return txt.includes("리뷰내용") || (txt.includes("리뷰글번호") && txt.includes("답글여부")) || txt.includes("리뷰도움수");
            });

            if (reviewTable) {
                const trs = Array.from(reviewTable.querySelectorAll("tbody tr")).filter(tr => {
                    return tr.querySelector("input[type='checkbox']") && (tr.innerText || "").trim().length > 0;
                });
                if (trs.length > 0) {
                    return { doc, type: "HTML_TABLE", table: reviewTable, rows: trs };
                }
            }
        }

        return { doc: document, type: "NONE", rows: [] };
    }

    function getRenderedGridRows(grid) {
        const rowParts = new Map();
        for (const row of grid.querySelectorAll(".ag-row[row-id], .ag-row[row-index]")) {
            const key = row.getAttribute("row-id") || row.getAttribute("row-index");
            if (!rowParts.has(key)) rowParts.set(key, []);
            rowParts.get(key).push(row);
        }
        const partsByRow = new Map();
        for (const parts of rowParts.values()) {
            const row = parts.find(part => part.querySelector("input[type='checkbox']")) || parts[0];
            partsByRow.set(row, parts);
        }
        return partsByRow;
    }

    async function visitReviewPage(info, visit, phase = "scan") {
        const isGrid = info.type === "AG_GRID";
        const seen = new Set();
        const globalList = isGrid ? [] : getGlobalReviewList(info.doc);
        const rawGrid = isGrid ? readGridSnapshot(info.table) : null;
        const tableColumns = isGrid ? null : resolveTableColIndexes(info.table);
        const readRows = async () => {
            if (!info.table?.isConnected) throw new Error("리뷰 목록이 바뀌었습니다. 검색 결과가 표시되면 다시 실행해 주세요.");
            const partsByRow = isGrid ? getRenderedGridRows(info.table) : null;
            const rows = partsByRow ? [...partsByRow.keys()] : info.rows;
            for (const [index, row] of rows.entries()) {
                const key = isGrid ? row.getAttribute("row-id") || row.getAttribute("row-index") : index;
                if (seen.has(key)) continue;
                const data = isGrid ? extractRenderedGridReview({ ...info, partsByRow, rawGrid }, row) :
                    extractSmartStoreRowData(row, tableColumns, globalList);
                seen.add(key);
                const pending = visit(data, row.querySelector("input[type='checkbox']"));
                if (pending) await pending;
            }
        };
        const viewport = isGrid && [...info.table.querySelectorAll(".ag-body-viewport, .ag-body-vertical-scroll-viewport")]
            .find(el => el.clientHeight > 0 && el.scrollHeight > el.clientHeight + 1);
        if (!viewport) {
            await readRows();
            return seen.size;
        }

        const originalTop = viewport.scrollTop;
        const render = () => new Promise(resolve => {
            info.doc.defaultView.requestAnimationFrame(() => info.doc.defaultView.requestAnimationFrame(resolve));
        });
        try {
            viewport.scrollTop = 0;
            await render();
            if (viewport.scrollTop > 1) throw new Error("리뷰 목록의 시작 위치로 이동하지 못했습니다.");

            while (true) {
                await readRows();
                const top = viewport.scrollTop;
                const bottom = viewport.scrollHeight - viewport.clientHeight;
                if (top >= bottom - 1) break;
                const step = Math.max(1, Math.floor(viewport.clientHeight * 0.8));
                const target = Math.min(top + step, bottom);

                let advanced = false;
                for (let attempt = 1; attempt <= 3; attempt++) {
                    if (!info.table.isConnected || !viewport.isConnected) {
                        throw new Error("리뷰 목록이 다시 그려져 페이지 확인을 중단했습니다.");
                    }

                    viewport.scrollTop = target;
                    await render();
                    const actual = viewport.scrollTop;
                    if (actual > top && actual <= target + 1) {
                        advanced = true;
                        break;
                    }

                    console.warn("[베베숲 AI] 리뷰 스크롤 이동 확인 실패", {
                        phase, attempt, checked: seen.size, from: top, target, actual,
                        scrollHeight: viewport.scrollHeight, viewportHeight: viewport.clientHeight
                    });
                    if (attempt < 3) await sleep(120);
                }
                if (!advanced) throw new Error("리뷰 페이지 끝까지 읽지 못했습니다.");
            }
        } finally {
            if (viewport.isConnected) viewport.scrollTop = originalTop;
        }
        return seen.size;
    }

    function getRawReviewNumber(data) {
        return String(data?.reviewNo ?? data?.reviewId ?? data?.productOrderReviewNo ??
            data?.review?.reviewNo ?? data?.productOrderReview?.reviewNo ?? "");
    }

    function readGridSnapshot(table) {
        const api = getGridApi(table);
        if (!api) return null;
        const byNumber = new Map();
        try {
            api.forEachNode(node => {
                const number = getRawReviewNumber(node.data);
                if (/^\d+$/.test(number)) byNumber.set(number, node);
            });
        } catch (error) {
            console.warn("[베베숲 AI] 리뷰 그리드 원문을 확인하지 못했습니다.", error);
        }
        return { api, byNumber };
    }

    function parseReplyState(value) {
        if (value === true) return "registered";
        if (value === false) return "unanswered";
        if (typeof value !== "string") return null;
        const text = value.replace(/\s+/gu, "").normalize("NFC");
        if (/^(?:N|(?:(?:판매자)?(?:답글|답변|댓글))?(?:미등록|미작성|미답변|미답글|없음))$/iu.test(text)) return "unanswered";
        if (/^(?:Y|(?:(?:판매자)?(?:답글|답변|댓글))?(?:등록|등록완료|등록됨|작성완료|작성됨)|답글완료|답변완료|등록된답글)$/iu.test(text)) return "registered";
        // 등록 표시 뒤에 날짜가 함께 나오는 셀도 같은 상태로 읽는다.
        if (/^(?:Y|(?:(?:판매자)?(?:답글|답변|댓글))?(?:등록완료|등록됨|작성완료|작성됨)|답글완료|답변완료)(?:\(?20\d\d[.\/-]\d{1,2}[.\/-]\d{1,2}\.?)(?:\d{1,2}:\d{2}(?::\d{2})?)?\)?$/iu.test(text)) return "registered";
        return null;
    }

    function readReplyState(cell, gridValue, raw, row) {
        const known = new Set();
        const record = value => {
            const state = parseReplyState(value);
            if (state) known.add(state);
        };
        record(cell?.innerText);
        record(cell?.textContent);
        record(gridValue);
        for (const target of [cell, ...(cell?.querySelectorAll("[aria-label], [title], [data-status]") || [])]) {
            if (!target) continue;
            record(target.getAttribute("aria-label"));
            record(target.getAttribute("title"));
            record(target.getAttribute("data-status"));
        }
        const actionLabel = action => (action.getAttribute("aria-label") || action.getAttribute("title") ||
            action.innerText || action.textContent || "").replace(/\s+/gu, "");
        if ([...(row?.querySelectorAll("button, a, [role='button']") || [])].some(action =>
            /^(?:판매자)?(?:답글|답변|댓글)(?:보기|수정|삭제)$/u.test(actionLabel(action)))) {
            known.add("registered");
        }
        if (cell) {
            const actions = [...cell.querySelectorAll("button, a, [role='button']")].map(actionLabel);
            if (actions.includes("수정") && actions.includes("삭제")) known.add("registered");
        }
        for (const item of [raw, raw?.review, raw?.productOrderReview]) {
            if (!item) continue;
            for (const key of ["replyYn", "sellerReplyYn", "replyStatus", "sellerReplyStatus"]) record(item[key]);
            if (item.answered === true || item.isAnswered === true || item.hasReply === true ||
                (typeof item.replyRegistrationDate === "string" && /^20\d\d[-./]\d{1,2}[-./]\d{1,2}/u.test(item.replyRegistrationDate))) {
                known.add("registered");
            }
        }
        return known.size === 1 ? known.values().next().value : null;
    }

    function extractRenderedGridReview(grid, row) {
        const cells = new Map();
        for (const part of grid.partsByRow.get(row)) {
            for (const cell of part.querySelectorAll(".ag-cell[col-id]")) {
                cells.set(cell.getAttribute("col-id"), cell);
            }
        }
        const cell = (...labels) => cells.get(labels.map(label => grid.columns.get(label)).find(id => id && cells.has(id)));
        const read = element => (element?.innerText || element?.textContent || "").trim();
        const gridRowId = row.getAttribute("row-id");
        const rowNode = gridRowId ? grid.rawGrid?.api.getRowNode?.(gridRowId) : null;
        const reviewNo = read(cell("리뷰글번호")) || getRawReviewNumber(rowNode?.data);
        const productCell = cell("상품명");
        const contentCell = cell("리뷰내용", "리뷰상세내용");
        const scoreCell = cell("구매자평점", "평점", "별점");
        const node = grid.rawGrid?.byNumber.get(reviewNo);
        const api = node ? grid.rawGrid.api : null;
        const gridValue = (...labels) => {
            const column = labels.map(label => grid.columns.get(label)).find(Boolean);
            if (!column || !api) return null;
            try {
                return api.getValue(column, node);
            } catch (error) {
                return null;
            }
        };
        const fromGrid = (...labels) => {
            const value = gridValue(...labels);
            return typeof value === "string" ? value.trim() : "";
        };

        const reviewControl = contentCell?.querySelector("button, a, [role='button']");
        const displayedReviewText = read(reviewControl) || read(contentCell);
        const fiberData = !node && reviewControl && reviewNo ? findReviewFromReactFiber(reviewControl) : null;
        const raw = node?.data || (getRawReviewNumber(fiberData) === reviewNo ? fiberData : null);
        const scoreColumn = ["구매자평점", "평점", "별점"].map(label => grid.columns.get(label)).find(Boolean);
        const score = extractReviewScore(raw, null, scoreColumn, -1, api, node, scoreCell);
        const productLink = productCell?.querySelector("a");
        const prodName = extractProductName(raw, null, null, -1, null, null) ||
            fromGrid("상품명") || productLink?.getAttribute("title") || read(productLink) || read(productCell);

        const contentColumn = ["리뷰내용", "리뷰상세내용"].map(label => grid.columns.get(label)).find(Boolean);
        const rawReviewText = extractReviewContent(raw, null, contentColumn, -1, api, node);
        const renderedPrefix = normalizeReviewedText(displayedReviewText).replace(/(?:\.{3,}|…+)$/u, "").trimEnd();
        const detailText = [reviewControl, contentCell].flatMap(element =>
            ["data-content", "data-original-title", "data-text", "title"].map(attr => element?.getAttribute(attr)?.trim())
        ).filter(value => value && renderedPrefix &&
            normalizeReviewedText(value).startsWith(renderedPrefix) &&
            normalizeReviewedText(value) !== normalizeReviewedText(displayedReviewText))
            .sort((a, b) => b.length - a.length)[0];
        const reviewText = rawReviewText || detailText || displayedReviewText;
        const hasFullReviewText = Boolean(rawReviewText || detailText);
        const replyStatus = readReplyState(cell("답글여부"), gridValue("답글여부"), raw, row);
        const displayStatus = read(cell("전시상태")) || fromGrid("전시상태");
        return {
            reviewNo: /^\d+$/.test(reviewNo) ? reviewNo : "",
            score, prodName, reviewText, hasFullReviewText,
            isHidden: /블라인드|비노출/.test(displayStatus),
            isNormalDisplay: displayStatus === "정상",
            author: read(cell("등록자")),
            date: read(cell("리뷰등록일")),
            optionInfo: extractOptionInfo(raw, null, null, -1) ||
                read(cell("옵션", "옵션명")) || fromGrid("옵션", "옵션명"),
            isAnswered: replyStatus === "registered",
            isReplyRegistered: replyStatus === "registered",
            replyStatusKnown: replyStatus !== null
        };
    }

    function getReviewPager(info) {
        if (!info.table) return null;

        const buttonSelector = "button, a, [role='button']";
        const numberSelector = `${buttonSelector}, strong, em, [aria-current='page'], span[class*='current' i], span[class*='selected' i]`;
        const label = control => (control.textContent || "").trim();
        const isNumber = control => /^[1-9]\d*$/u.test(label(control));
        const enabled = control => control?.matches(buttonSelector) && !control.disabled &&
            control.getAttribute("aria-disabled") !== "true" &&
            !/(?:^|[\s_-])(?:is[-_]?)?disabled(?:$|[\s_-])/i.test(control.getAttribute("class") || "") &&
            !control.closest("[inert]");
        const accessibleName = control =>
            (control.getAttribute("aria-label") || control.getAttribute("title") || label(control)).trim();
        const isCurrent = control => {
            const item = control.closest("li") || control.parentElement;
            return ["page", "true"].includes(control.getAttribute("aria-current")) ||
                control.getAttribute("aria-selected") === "true" ||
                control.getAttribute("aria-pressed") === "true" ||
                control.matches("strong, em") ||
                /(?:^|[\s_-])(?:is[-_]?)?(?:active|selected|current|on)(?:$|[\s_-])/i
                    .test(`${control.getAttribute("class") || ""} ${item?.getAttribute("class") || ""}`);
        };
        const afterGrid = element => !info.table.contains(element) &&
            Boolean(info.table.compareDocumentPosition(element) & 4) &&
            !element.closest("#bebesup-helper-panel, [role='dialog'], table tbody, .ag-row") && isVisible(element);

        const parse = (container, structural = false) => {
            if (!afterGrid(container)) return null;
            const controls = [...container.querySelectorAll(numberSelector)].filter(control =>
                isVisible(control) && !control.parentElement?.closest(buttonSelector) &&
                (control.matches(buttonSelector) || !control.querySelector(buttonSelector)));
            if (controls.length > 24) return null;
            const numbered = controls.filter(isNumber);
            if (!numbered.length) return null;
            const values = numbered.map(control => Number(label(control)));
            if (values.some((number, index) => index > 0 && number !== values[index - 1] + 1)) return null;
            const leading = controls.slice(0, controls.indexOf(numbered[0]));
            const trailing = controls.slice(controls.indexOf(numbered.at(-1)) + 1);
            const arrows = list => list.filter(control => control.matches(buttonSelector) &&
                (/^[<>‹›«»←→]$/u.test(label(control)) || /이전|다음|처음|마지막|previous|next|first|last/i.test(accessibleName(control)) ||
                    (!accessibleName(control) && Boolean(control.querySelector("svg, i, img")))));
            const backArrows = arrows(leading);
            const forwardArrows = arrows(trailing);
            if (structural && (numbered.length < 2 || !backArrows.length || !forwardArrows.length ||
                backArrows.length !== leading.length || forwardArrows.length !== trailing.length)) return null;

            const active = numbered.filter(isCurrent);
            const disabled = numbered.filter(control => !enabled(control));
            if (active.length > 1 || (!active.length && disabled.length > 1)) return null;
            const currentControl = active[0] || disabled[0] ||
                (numbered.length === 1 && !structural ? numbered[0] : null) ||
                (backArrows.length === 1 && !enabled(backArrows[0]) && values[0] === 1 ? numbered[0] : null) ||
                (forwardArrows.length === 1 && !enabled(forwardArrows[0]) ? numbered.at(-1) : null);
            if (!currentControl) return null;
            const current = Number(label(currentControl));
            const pageOne = numbered.find(control => label(control) === "1");
            const firstButton = backArrows.find(control => /^(?:첫\s*페이지|처음\s*페이지|first\s*page)$/i.test(accessibleName(control)));
            const first = current === 1 ? null : [pageOne, firstButton].find(enabled);
            const nextNumber = numbered.find(control => Number(label(control)) === current + 1);
            if (enabled(nextNumber)) return { current, first, next: nextNumber };
            if (current !== values.at(-1)) return null;
            const nextArrow = forwardArrows.find(control => /^(?:다음(?:\s*페이지)?|next(?:\s*page)?)$/i.test(accessibleName(control))) ||
                (forwardArrows.length === 1 ? forwardArrows[0] : null);
            if (nextArrow) return { current, first, next: enabled(nextArrow) ? nextArrow : null };
            return trailing.length === 0 ? { current, first, next: null } : null;
        };

        const selectors = "nav, [role='navigation'], [class*='pagination' i], .paginate, .ag-paging-panel";
        const named = [...info.doc.querySelectorAll(selectors)].map(element => [element, parse(element)])
            .filter(([, result]) => result);
        const innermost = named.filter(([element]) => !named.some(([other]) => other !== element && element.contains(other)));
        if (innermost.length === 1) return innermost[0][1];
        if (innermost.length > 1) return null;

        // 일부 목록에서는 페이지 번호와 화살표가 일반 div 아래에 표시된다.
        const groups = new Map();
        for (const number of info.doc.querySelectorAll(numberSelector)) {
            if (!isNumber(number) || !afterGrid(number)) continue;
            let container = number.parentElement;
            for (let depth = 0; container && depth < 5 && afterGrid(container); depth++, container = container.parentElement) {
                const result = parse(container, true);
                if (!result) continue;
                groups.set(container, result);
                break;
            }
        }
        return groups.size === 1 ? groups.values().next().value : null;
    }

    function getVisibleReviewPageKey(info) {
        if (info.type !== "AG_GRID") return info.rows.slice(0, 3).map(row => row.innerText).join("|");
        const partsByRow = getRenderedGridRows(info.table);
        return [...partsByRow.keys()].slice(0, 4)
            .map(row => extractRenderedGridReview({ ...info, partsByRow }, row).reviewNo).filter(Boolean).join("|");
    }

    async function advanceReviewPage(info, pager) {
        const previous = getVisibleReviewPageKey(info);
        if (!previous) return false;
        pager.next.click();
        let changedKey = "";
        for (let attempt = 0; attempt < 50; attempt++) {
            await sleep(200);
            const nextInfo = findReviewTableInfo();
            if (!nextInfo.rows.length || nextInfo.doc !== info.doc) continue;
            const currentKey = getVisibleReviewPageKey(nextInfo);
            if (!currentKey || currentKey === previous) continue;
            if (currentKey === changedKey) return true;
            changedKey = currentKey;
        }
        return false;
    }

    function getGridApi(reviewTable = null) {
        const docs = [reviewTable?.ownerDocument || document];
        try {
            const iframes = document.querySelectorAll("iframe, frame");
            for (let i = 0; i < iframes.length; i++) {
                try {
                    const fDoc = iframes[i].contentDocument || iframes[i].contentWindow?.document;
                    if (!reviewTable && fDoc && !docs.includes(fDoc)) docs.push(fDoc);
                } catch(e) {}
            }
        } catch(e) {}

        for (const doc of docs) {
            const win = doc.defaultView || window;
            const gridEls = reviewTable ? [reviewTable, ...reviewTable.querySelectorAll(".ag-root, [role='grid'], .ag-body-viewport")] :
                Array.from(doc.querySelectorAll(".ag-root-wrapper, .ag-root, [role='grid'], .ag-theme-balham, div[class*='ag-']"));
            for (const el of gridEls) {
                if (el.__agComponent) {
                    const api = el.__agComponent.gridOptions?.api || el.__agComponent.gridApi;
                    if (api && typeof api.forEachNode === "function") return api;
                }
            }
            if (win.angular) {
                const scopeEls = reviewTable ? gridEls : [...gridEls, doc.querySelector("#content"), doc.querySelector(".seller-content"), doc.body];
                for (const el of scopeEls.filter(Boolean)) {
                    try {
                        const scope = win.angular.element(el).scope();
                        const api = scope?.gridOptions?.api || scope?.gridApi || scope?.vm?.gridOptions?.api || scope?.vm?.gridApi;
                        if (api && typeof api.forEachNode === "function") return api;
                    } catch(e) {}
                }
            }
        }
        return null;
    }

    // ========================================================
    // 🔘 [답글작성] 버튼 탐색기 (테이블 인근 툴바 및 전역/iframe 탐색)
    // ========================================================
    function findBatchReplyButton(doc) {
        return Array.from(doc.querySelectorAll("button, input[type='button'], [role='button']")).find(button => {
            if (button.disabled || !isVisible(button) ||
                button.closest("#bebesup-helper-panel, .ag-row, tbody, tr, [role='dialog'], .modal-content, .n-layer-popup")) return false;
            const label = (button.innerText || button.value || button.textContent || "").replace(/\s+/g, "");
            return label === "답글작성" || label === "일괄답글작성";
        });
    }

    // ========================================================
    // 📝 [답글 작성 팝업 모달 & 텍스트 영역] 탐색기
    // - 네이버 스마트스토어 "판매자 일괄 답글 작성" 모달 구조:
    //   1행: [리뷰 글번호] -> 선택된 리뷰 번호 목록 (절대 건드리면 안 됨!)
    //   2행: [답글 내용]   -> 실제 작성할 공식 답변 내용 (여기에 정확히 입력!)
    // ========================================================
    function isVisible(element) {
        return element.getClientRects().length > 0 &&
            element.ownerDocument.defaultView?.getComputedStyle(element).visibility === "visible";
    }

    function findReplyModalInfo(preferredDoc) {
        const docs = [preferredDoc, document];
        try {
            const iframes = document.querySelectorAll("iframe, frame");
            for (let i = 0; i < iframes.length; i++) {
                try {
                    const fDoc = iframes[i].contentDocument || iframes[i].contentWindow?.document;
                    if (fDoc && !docs.includes(fDoc)) docs.push(fDoc);
                } catch(e) {}
            }
        } catch(e) {}

        for (const doc of docs) {
            if (!doc) continue;

            // 1. "판매자 일괄 답글 작성" 모달 컨테이너 탐색 (실제 화면에 표시된 모달만 검사)
            const modals = Array.from(doc.querySelectorAll(".modal-content, div.modal, [role='dialog'], .n-layer-popup, div[class*='layer_popup'], div[class*='modal'], div[class*='popup'], div[class*='layer']"));
            for (const modal of modals.reverse()) {
                if (modal.closest("#bebesup-helper-panel") || !isVisible(modal)) continue;
                const text = (modal.innerText || "").replace(/\s+/g, "");
                if (!/리뷰(?:글)?번호/.test(text) || !text.includes("답글내용")) continue;

                const tas = modal.querySelectorAll("textarea");
                const replyBox = tas[1];
                if (tas.length === 2 && isVisible(replyBox) && !replyBox.disabled && !replyBox.readOnly) {
                    return { modal, reviewNumbers: tas[0], textarea: replyBox, doc };
                }
            }
        }
        return null;
    }

    function getReviewIssueText(text) {
        return text
            .replace(/(?:빨리\s*)?안\s*말라(?:서|요)|(?:잘\s*)?안\s*찢어(?:지고|져서|지는\s*게)|찢어지지\s*않으면서|마르지\s*않도록|잘\s*마르지도\s*않고/gu, " ")
            .replace(/먼지\s*없이\s*깔끔|먼지\s*닦(?:거나|을\s*때)|얼룩\s*닦을\s*때|제조일(?:도|이|은)?\s*오래된\s*게\s*아니라|종류\s*별로(?=\s*(?:가장|다|모두|항상|계속|한\s*번씩))|사용\s*시\s*불편함이\s*없/gu, " ")
            .replace(/포장지(?:도|가|는|부터)?\s*(?:(?:한눈에\s*봐도|더|진짜|아주)\s*)?(?:고퀄|예쁘(?:게|네요)|색상(?:도|이)?\s*(?:이쁘네요|예쁘네요))|고급스런\s*프리미엄\s*포장지|포장지(?:도|가)?\s*한눈에\s*봐도\s*고퀄/gu, " ")
            .replace(/(?:타사\s*제품\s*사용할\s*땐|다른\s*건|다른\s*제품은)[^.!?。]{0,55}(?:아쉬웠는데|이상한\s*냄새나고\s*하는데)(?=\s*(?:이번\s*베베숲|이번\s*제품|여기\s*꺼|베베숲))/gu, " ")
            .replace(/저녁\s*늦게\s*시켰는데\s*바로\s*배송|없으면\s*아쉬운\s*물티슈/gu, " ")
            .replace(/유통기한\s*표기\s*위치가\s*변경됐네요(?=\.\s*마감부쪽으로\s*바뀌었어요)|포장지\s*제품으로\s*사용하다가\s*만족/gu, " ")
            .replace(/얇아서(?=[^.!?。]{0,35}(?:쓰기|쓰기에는)\s*부담\s*없)|건조할\s*때(?=\s*(?:아이|아기)?\s*피부에\s*발라)/gu, " ")
            .replace(/(?:물기|수분)(?:가|이|도)?\s*적당(?:해|해서|하고|합니다)|끈적(?:임이|임)?\s*(?:없어서|없고|이지\s*않고)/gu, " ")
            .replace(/포장지(?:도|가|는|부터)?\s*(?:(?:더|진짜|아주)\s*)?(?:고급(?:스러워요|져요)|예쁘(?:네요|게)|색상도\s*이쁘네요)/gu, " ")
            .replace(/(?:제품|박스|포장)(?:의|에|도|은|이)?\s*파손\s*안\s*되게|(?:터진\s*거\s*)?오염된\s*거\s*없이/gu, " ")
            .replace(/병원에서\s*출산\s*선물로\s*받은|출산하고\s*병원,?\s*조리원에\s*가져갈/gu, " ")
            .replace(/발진(?:도|이)?\s*(?:안|않)\s*나고|(?:불필요한\s*)?스티커가\s*붙어\s*있지\s*않아/gu, " ")
            .replace(/유통기한(?:이|은|도)?\s*20\d{2}년\s*\d{1,2}월까지로\s*찍혀\s*있어(?=\s*오래\s*두고\s*써도\s*괜찮)/gu, " ")
            .replace(/시리즈\s*별로(?=\s*종류)|(?:조리원|여행|외출)[^.!?。]{0,14}(?:가지고|들고)\s*가려고|얇아서(?=\s*(?:집안일|청소용)\s*에?\s*쓰려고)/gu, " ")
            .replace(/종류별로(?=\s*(?:모두|다|계속)\s*(?:사용|쓰))|더러워진\s*곳을\s*닦을\s*때|얼룩\s*닦으면|사기\s*좋아요(?=\s*[!.!?~]|$)/gu, " ")
            .replace(/이(?=물\s*티슈)/gu, "이 ")
            .replace(/(?:발진|두드러기|트러블|피부염|알레르기|가려움)(?:도|이|가|은|는)?\s*(?:없이|없고|없어서|없었어요|없었습니다|없네요|없어요|없습니다)(?=[\s.!?,。]|$)/gu, " ")
            .replace(/찢어지지\s*않고(?=\s*(?:탄탄|튼튼|견고))/gu, " ")
            .replace(/(?:마르지|찢어지지|얇지|자극적이지)\s*않(?:고|아서|아|아요|습니다|았고|았습니다|았어요)(?=[\s.!?,。~^]|$)/gu, " ")
            .replace(/잘\s*안\s*찢어져요(?=[\s.!?,。~^]|$)/gu, " ")
            .replace(/얇아서(?=[^.!?。]{0,25}넣어\s*두기\s*편)/gu, " ")
            .replace(/건조한(?=\s*(?:아이|아기)?\s*피부를\s*촉촉)/gu, " ")
            .replace(/끈적임(?:이|도)?\s*(?:없이|없고)(?=[\s.!?,。]|$)/gu, " ")
            .replace(/(?:마르지\s*않는|마르지\s*않게|건조하지\s*않아|수분\s*마름\s*없이|너무\s*얇지도\s*않구)(?=[\s.!?,。]|$)/gu, " ")
            .replace(/포장\s*상태(?:도|가|는)?\s*(?:(?:아주|정말|매우)\s*)?(?:좋아요|좋습니다|깔끔해요)(?=[\s.!?,。]|$)/gu, " ")
            .replace(/유통기한(?:도|이|은)?\s*(?:(?:20)?\d{2}\s*년\s*\d{1,2}\s*월까지(?:라)?\s*)?(?=(?:(?:아주|아즈)\s*)?넉넉|오래\s*두고\s*써도\s*괜찮)/gu, " ")
            .replace(/찢어질\s*걱정이\s*없어요(?=[\s.!?,。]|$)/gu, " ")
            .replace(/더러워지면\s*(?:그냥\s*)?버리(?:고|거나|면|는)/gu, " ");
    }

    function getSpecificComplaint(text) {
        if (/가격(?:이|은|도)?\s*(?:(?:좀|조금|너무|많이|살짝)\s*)?비(?:싸|싼|쌉)/u.test(text)) {
            return { group: "정책/쿠폰/가격", issue: "가격 부담", detail: "고객이 가격 부담을 언급함", action: "가격에 대한 의견을 확인하고 공감 답글 검토" };
        }
        if (/(?:제조일(?:자)?|제조년월|생산일자|유통기한)[^!?。]{0,65}(?:흐리|흐려|흐릿|희미|잘\s*안\s*보|안\s*보이|읽기\s*어렵|번져)/u.test(text)) {
            return { group: "날짜 표시 가독성", issue: "제조일자·유통기한 표시 가독성", detail: "고객이 날짜 표기가 흐리거나 읽기 어렵다고 함", action: "날짜 인쇄 상태를 확인하고 품질팀에 공유" };
        }
        if (/얇고\s*작|(?:예전|이전|기존)[^.!?。]{0,30}보다\s*(?:더\s*)?(?:얇|작)/u.test(text)) {
            return { group: "원단/두께/사이즈", issue: "두께·크기 차이", detail: "고객이 이전 제품보다 얇거나 작다고 느꼈음", action: "비교 제품과 규격을 확인하고 공감 답글 검토" };
        }
        if (/먼지(?:가|는|도)?\s*(?:(?:너무|정말|많이)\s*)?(?:많|묻|나왔|붙)/u.test(text)) {
            return { group: "위생/먼지/오염", issue: "먼지·오염 신고", detail: "고객이 제품에 먼지가 많거나 묻어 있었다고 함", action: "제품·포장 상태를 확인하고 개별 안내 검토" };
        }
        return null;
    }

    function analyzeReviewData(rawReviews) {
        let redCount = 0;
        let yellowCount = 0;
        let greenCount = 0;
        let totalScore = 0;
        let ratedCount = 0;

        const issueCounts = {
            "캡/뚜껑 헐거움": 0,
            "수분/마름/물기부족": 0,
            "위생/먼지/오염": 0,
            "배송/박스파손": 0,
            "원단/두께/사이즈": 0,
            "피부/성분 민감": 0,
            "정책/쿠폰/가격": 0,
            "날짜 표시 가독성": 0,
            "기타 불만": 0
        };

        const analyzedList = rawReviews.map((r, i) => {
            const originalText = String(r.text || "").trim();
            const text = getReviewIssueText(originalText);
            const score = r.score ?? 0;
            if (score > 0) {
                totalScore += score;
                ratedCount++;
            }

            let grade = "GREEN";
            let issueType = "단순 만족/칭찬";
            let rootCause = "제품 품질 만족 및 지속 재구매";
            let action = "정성 감사 답글 등록";

            // 1. RED 검사 (안전성/위생 중대 클레임)
            const redKeywords = ["발진", "두드러기", "가려", "붉", "빨갛", "알레르기", "트러블", "피부염", "곰팡이", "이물", "벌레", "악취", "썩", "변질", "침전", "소송", "고발", "신고"];
            const matchedRed = redKeywords.filter(k => text.includes(k));

            if (matchedRed.length > 0) {
                grade = "RED";
                redCount++;
                issueType = "안전/품질 중대 클레임";
                rootCause = `🚨 민감 안전 키워드 감지 (${matchedRed.join(", ")})`;
                action = "🚨 유선 CS 전담팀 긴급 연결 & 생산 제조번호/Lot 추적";
            } else {
                // 2. YELLOW 검사 (속성 불만 / 품질 개선 VOC)
                let isYellow = false;

                const specificComplaint = getSpecificComplaint(text);
                if (specificComplaint) {
                    issueCounts[specificComplaint.group]++;
                    issueType = specificComplaint.issue;
                    rootCause = specificComplaint.detail;
                    action = specificComplaint.action;
                    isYellow = true;
                } else if (["반품", "새거가 아닌", "새것이 아닌", "새상품이 아닌", "새제품이 아닌", "중고", "누가 쓰던", "개봉", "뜯어진", "포장지", "포장 불량", "포장 상태", "포장 엉망", "포장이 엉망", "변색", "지워지지", "주의부탁", "주의 부탁", "배송 오류", "배송오류", "오배송", "누락", "배송에 이런"].some(k => text.includes(k))) {
                    issueCounts["배송/박스파손"]++;
                    issueType = "배송/포장/반품의심/변색";
                    rootCause = "반품/중고 의심 또는 외관 포장 오염/변색/배송 착오";
                    action = "🚨 물류/검수팀 출고 이력 점검 & 고객 안심 1:1 안내";
                    isYellow = true;
                } else if (["패스 하", "패스하", "패스합", "패스요", "패스 권", "패스하세요", "두꺼운 걸 찾", "두꺼운 거 찾", "사지 마", "사지마", "구매하지 마", "비추", "살 걸", "살걸", "괜히 샀", "교환하고 싶", "교환 원", "환불하고 싶", "제조일"].some(k => text.includes(k))) {
                    issueCounts["기타 불만"]++;
                    issueType = "구매만류/교환희망/후회";
                    rootCause = "고객 불만족으로 인한 타 구매자 만류 또는 교환/환불 희망";
                    action = "🟡 1:1 상담 연결 및 교환/반품 CS 지원";
                    isYellow = true;
                } else if (["재단", "실처럼", "실밥", "올 풀림", "올풀림", "마감 불량", "마감 아쉽", "깔끔하지 않", "너무 얇", "두께 얇", "두께 아쉽", "얇아", "얇네", "비쳐", "비침", "너무 작", "사이즈 작", "크기 작"].some(k => text.includes(k))) {
                    issueCounts["원단/두께/사이즈"]++;
                    issueType = "원단/재단/실밥/두께";
                    rootCause = "원단 재단/마감 품질 불량 또는 두께 기대치 미달";
                    action = "🟡 생산품질팀 원단 컷팅/실밥 공정 점검 VOC 공유";
                    isYellow = true;
                } else if (["헐거", "열려", "안닫", "뚜껑", "캡 헐", "캡이 헐", "캡 부러"].some(k => text.includes(k))) {
                    issueCounts["캡/뚜껑 헐거움"]++;
                    issueType = "캡/뚜껑 헐거움";
                    rootCause = "캡 체결 장력 불량 또는 스티커 밀봉 약함";
                    action = "🟡 캡 체결 공정 VOC 공유 & 공감 사과 답글";
                    isYellow = true;
                } else if (["마름", "말라", "물기 부족", "물기 없", "물기 마", "물기 적", "수분이 좀", "수분 아쉽", "뒤집어서"].some(k => text.includes(k))) {
                    issueCounts["수분/마름/물기부족"]++;
                    issueType = "수분/마름/물기부족";
                    rootCause = "보관 중 수분 증발 또는 원단 함습량 편차";
                    action = "🟡 생산품질팀 수분 함량 점검 VOC 공유";
                    isYellow = true;
                } else if (["먼지", "오염", "더러", "얼룩", "재고", "찝찝"].some(k => text.includes(k))) {
                    issueCounts["위생/먼지/오염"]++;
                    issueType = "위생/먼지/오염";
                    rootCause = "물류 창고 보관/적재 환경 먼지 유입";
                    action = "🟡 물류창고 포장/적재 환경 점검 요청";
                    isYellow = true;
                } else if (["터져", "찌그러", "박스 파손", "찢어", "찢김"].some(k => text.includes(k))) {
                    issueCounts["배송/박스파손"]++;
                    issueType = "배송/박스파손";
                    rootCause = "택배 운송 중 충격으로 외박스 파손";
                    action = "🟡 택배사 파손 클레임 및 완충재 보강";
                    isYellow = true;
                } else if (["아토피", "효과 없", "효과가 없", "간지", "따가", "뒤집", "안맞"].some(k => text.includes(k))) {
                    issueCounts["피부/성분 민감"]++;
                    issueType = "피부/성분 민감";
                    rootCause = "개인 체질/피부 타입별 반응 차이";
                    action = "🟡 정중한 1:1 안내 (화장품법 준수)";
                    isYellow = true;
                } else if (["횡포", "차별", "상술", "배신", "사용불가", "사용삭제", "막아버", "가격 인상", "비싸요", "돈 아깝"].some(k => text.includes(k))) {
                    issueCounts["정책/쿠폰/가격"]++;
                    issueType = "정책/쿠폰/가격";
                    rootCause = "프로모션/쿠폰/멤버십 정책 불만";
                    action = "🟡 마케팅/프로모션팀 정책 VOC 공유";
                    isYellow = true;
                } else if (score <= 3 || ["실망", "별로", "아쉽", "후회", "비추"].some(k => text.includes(k))) {
                    issueCounts["기타 불만"]++;
                    issueType = "기타 아쉬움";
                    rootCause = "일반 기대치 불만족";
                    action = "🟡 공감 답글 검토";
                    isYellow = true;
                }

                if (isYellow) {
                    grade = "YELLOW";
                    yellowCount++;
                } else {
                    grade = "GREEN";
                    greenCount++;
                }
            }

            return {
                no: i + 1,
                id: r.id || "-",
                author: r.author || "-",
                date: r.date || "-",
                prodName: r.prodName || "-",
                score,
                text: originalText,
                grade,
                issueType,
                rootCause,
                action
            };
        });

        const avgScore = ratedCount > 0 ? (totalScore / ratedCount).toFixed(2) : "—";
        return {
            total: rawReviews.length,
            avgScore,
            redCount,
            yellowCount,
            greenCount,
            issueCounts,
            analyzedList
        };
    }

    // 📊 대시보드 팝업 UI 생성 및 렌더링
    function showAnalysisDashboardModal(data) {
        if (document.getElementById("bebesup-analysis-modal")) {
            document.getElementById("bebesup-analysis-modal").remove();
        }

        const modalOverlay = document.createElement("div");
        modalOverlay.id = "bebesup-analysis-modal";
        modalOverlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: rgba(0, 0, 0, 0.65);
            z-index: 100000000;
            display: flex;
            justify-content: center;
            align-items: center;
            font-family: -apple-system, BlinkMacSystemFont, "Malgun Gothic", sans-serif;
            animation: fadeIn 0.2s ease;
        `;

        const greenRate = data.total > 0 ? ((data.greenCount / data.total) * 100).toFixed(1) : 0;
        const yellowRate = data.total > 0 ? ((data.yellowCount / data.total) * 100).toFixed(1) : 0;
        const redRate = data.total > 0 ? ((data.redCount / data.total) * 100).toFixed(1) : 0;

        let issueBarsHtml = "";
        for (const [k, v] of Object.entries(data.issueCounts)) {
            if (v > 0) {
                const pct = data.total > 0 ? ((v / data.total) * 100).toFixed(1) : 0;
                issueBarsHtml += `
                    <div style="margin-bottom:8px;">
                        <div style="display:flex; justify-content:space-between; font-size:12px; margin-bottom:3px;">
                            <span style="font-weight:bold; color:#333;">${k}</span>
                            <span style="color:#666;">${v}건 (${pct}%)</span>
                        </div>
                        <div style="width:100%; height:7px; background:#eee; border-radius:10px; overflow:hidden;">
                            <div style="width:${pct}%; height:100%; background:#f57c00; border-radius:10px;"></div>
                        </div>
                    </div>
                `;
            }
        }
        if (!issueBarsHtml) {
            issueBarsHtml = "<div style='color:#888; font-size:12px; padding:10px 0;'>감지된 품질 불만 이슈가 없습니다. (전체 만족)</div>";
        }

        modalOverlay.innerHTML = `
            <div style="width:1000px; max-width:94vw; height:88vh; background:#ffffff; border-radius:16px; box-shadow:0 12px 40px rgba(0,0,0,0.3); display:flex; flex-direction:column; overflow:hidden;">
                
                <!-- 헤더 -->
                <div style="background:linear-gradient(135deg, #00b050, #00873d); padding:16px 24px; color:white; display:flex; justify-content:space-between; align-items:center;">
                    <div>
                        <div style="font-size:18px; font-weight:bold; display:flex; align-items:center; gap:8px;">
                            <span>🌿 베베숲 스마트스토어 실시간 리뷰 AI 분석 리포트</span>
                            <span style="background:rgba(255,255,255,0.25); font-size:11px; padding:2px 8px; border-radius:12px;">현재 검색 페이지</span>
                        </div>
                        <div style="font-size:12px; opacity:0.9; margin-top:4px;">
                            총 분석 건수: <b>${data.total}건</b> | 평균 평점: <b>★ ${data.avgScore} / 5.0</b>
                        </div>
                    </div>
                    <button id="modal-close-btn" style="background:none; border:none; color:white; font-size:22px; cursor:pointer; font-weight:bold; padding:0 8px;">✕</button>
                </div>

                <!-- 상단 KPI 카드 -->
                <div style="padding:16px 24px; background:#f8fafc; border-bottom:1px solid #e2e8f0; display:grid; grid-template-columns: repeat(4, 1fr); gap:12px;">
                    <div style="background:white; border:1px solid #e2e8f0; border-radius:10px; padding:12px; text-align:center;">
                        <div style="font-size:11px; color:#64748b; font-weight:bold;">총 수집 리뷰</div>
                        <div style="font-size:22px; font-weight:bold; color:#0f172a; margin-top:2px;">${data.total}<span style="font-size:13px; font-weight:normal;">건</span></div>
                        <div style="font-size:11px; color:#00b050; margin-top:2px;">★ 평점 ${data.avgScore}</div>
                    </div>
                    <div style="background:white; border:1.5px solid #ef4444; border-radius:10px; padding:12px; text-align:center;">
                        <div style="font-size:11px; color:#ef4444; font-weight:bold;">🚨 긴급 클레임 (RED)</div>
                        <div style="font-size:22px; font-weight:bold; color:#ef4444; margin-top:2px;">${data.redCount}<span style="font-size:13px; font-weight:normal;">건</span></div>
                        <div style="font-size:11px; color:#ef4444; margin-top:2px;">${redRate}% (유선 CS 대상)</div>
                    </div>
                    <div style="background:white; border:1.5px solid #f59e0b; border-radius:10px; padding:12px; text-align:center;">
                        <div style="font-size:11px; color:#d97706; font-weight:bold;">🟡 품질/은닉불만 (YELLOW)</div>
                        <div style="font-size:22px; font-weight:bold; color:#d97706; margin-top:2px;">${data.yellowCount}<span style="font-size:13px; font-weight:normal;">건</span></div>
                        <div style="font-size:11px; color:#d97706; margin-top:2px;">${yellowRate}% (품질팀 공유)</div>
                    </div>
                    <div style="background:white; border:1.5px solid #10b981; border-radius:10px; padding:12px; text-align:center;">
                        <div style="font-size:11px; color:#059669; font-weight:bold;">🟢 만족/칭찬 (GREEN)</div>
                        <div style="font-size:22px; font-weight:bold; color:#059669; margin-top:2px;">${data.greenCount}<span style="font-size:13px; font-weight:normal;">건</span></div>
                        <div style="font-size:11px; color:#059669; margin-top:2px;">${greenRate}% (분석 분류)</div>
                    </div>
                </div>

                <!-- 본문 영역 (좌측 이슈 통계 + 우측 상세 테이블) -->
                <div style="flex:1; display:flex; overflow:hidden;">
                    <!-- 좌측: 불만 유형별 발생 빈도 -->
                    <div style="width:280px; border-right:1px solid #e2e8f0; padding:16px; background:#ffffff; overflow-y:auto;">
                        <div style="font-size:13px; font-weight:bold; color:#1e293b; margin-bottom:12px; display:flex; align-items:center; gap:5px;">
                            <span>📈 불만 속성별 발생 빈도</span>
                        </div>
                        ${issueBarsHtml}
                    </div>

                    <!-- 우측: 필터 탭 & 상세 테이블 -->
                    <div style="flex:1; display:flex; flex-direction:column; overflow:hidden;">
                        <!-- 탭 바 -->
                        <div style="padding:10px 16px; border-bottom:1px solid #e2e8f0; display:flex; gap:8px; background:#f8fafc;">
                            <button class="tab-btn active" data-filter="ALL" style="background:#00b050; color:white; border:none; padding:5px 12px; border-radius:15px; font-size:12px; font-weight:bold; cursor:pointer;">전체 (${data.total})</button>
                            <button class="tab-btn" data-filter="RED" style="background:#f1f5f9; color:#ef4444; border:none; padding:5px 12px; border-radius:15px; font-size:12px; font-weight:bold; cursor:pointer;">🚨 긴급 RED (${data.redCount})</button>
                            <button class="tab-btn" data-filter="YELLOW" style="background:#f1f5f9; color:#d97706; border:none; padding:5px 12px; border-radius:15px; font-size:12px; font-weight:bold; cursor:pointer;">🟡 품질 VOC (${data.yellowCount})</button>
                            <button class="tab-btn" data-filter="GREEN" style="background:#f1f5f9; color:#059669; border:none; padding:5px 12px; border-radius:15px; font-size:12px; font-weight:bold; cursor:pointer;">🟢 칭찬 GREEN (${data.greenCount})</button>
                        </div>

                        <!-- 테이블 스크롤 컨테이너 -->
                        <div style="flex:1; overflow-y:auto; padding:0;">
                            <table style="width:100%; border-collapse:collapse; font-size:12px; text-align:left;">
                                <thead style="position:sticky; top:0; background:#f1f5f9; z-index:10; border-bottom:1px solid #cbd5e1;">
                                    <tr>
                                        <th style="padding:8px 12px; width:65px;">등급</th>
                                        <th style="padding:8px 8px; width:45px;">평점</th>
                                        <th style="padding:8px 10px; width:110px;">상품명</th>
                                        <th style="padding:8px 10px;">리뷰 내용</th>
                                        <th style="padding:8px 10px; width:140px;">핵심 원인 요약</th>
                                        <th style="padding:8px 10px; width:140px;">조치 사항</th>
                                    </tr>
                                </thead>
                                <tbody id="analysis-table-body">
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <!-- 푸터 액션 바 -->
                <div style="padding:12px 24px; background:#f8fafc; border-top:1px solid #e2e8f0; display:flex; justify-content:space-between; align-items:center;">
                    <div style="font-size:12px; color:#64748b;">
                        현재 검색 페이지에서 읽은 리뷰입니다. 다음 페이지는 이동해서 분석해 주세요.
                    </div>
                    <div style="display:flex; gap:8px;">
                        <button id="export-csv-btn" style="background:#10b981; color:white; border:none; padding:8px 16px; border-radius:8px; font-size:12px; font-weight:bold; cursor:pointer;">
                            📥 분석 결과 엑셀(CSV) 저장
                        </button>
                        <button id="copy-summary-btn" style="background:#0288d1; color:white; border:none; padding:8px 16px; border-radius:8px; font-size:12px; font-weight:bold; cursor:pointer;">
                            📋 요약 리포트 복사
                        </button>
                        <button id="modal-footer-close-btn" style="background:#e2e8f0; color:#334155; border:none; padding:8px 16px; border-radius:8px; font-size:12px; font-weight:bold; cursor:pointer;">
                            닫기
                        </button>
                    </div>
                </div>

            </div>
        `;

        document.body.appendChild(modalOverlay);

        // 테이블 렌더링 함수
        const tbody = modalOverlay.querySelector("#analysis-table-body");
        function renderRows(filterGrade) {
            tbody.innerHTML = "";
            const filtered = filterGrade === "ALL" ? data.analyzedList : data.analyzedList.filter(item => item.grade === filterGrade);

            filtered.forEach(item => {
                const tr = document.createElement("tr");
                tr.style.borderBottom = "1px solid #f1f5f9";
                if (item.grade === "RED") tr.style.background = "#fef2f2";
                else if (item.grade === "YELLOW") tr.style.background = "#fffbeb";

                let badgeColor = "#10b981";
                if (item.grade === "RED") badgeColor = "#ef4444";
                if (item.grade === "YELLOW") badgeColor = "#f59e0b";

                tr.innerHTML = `
                    <td style="padding:8px 12px;">
                        <span style="background:${badgeColor}; color:white; font-size:10px; font-weight:bold; padding:2px 7px; border-radius:10px;">${item.grade}</span>
                    </td>
                    <td style="padding:8px 8px; font-weight:bold; color:#f57c00;">★ ${item.score}</td>
                    <td style="padding:8px 10px; color:#475569; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:110px;" title="${item.prodName}">${item.prodName}</td>
                    <td style="padding:8px 10px; line-height:1.4; color:#1e293b;">${item.text}</td>
                    <td style="padding:8px 10px; color:#475569; font-size:11px;">${item.rootCause}</td>
                    <td style="padding:8px 10px; font-size:11px; font-weight:bold; color:${item.grade === "RED" ? "#ef4444" : "#475569"};">${item.action}</td>
                `;
                tbody.appendChild(tr);
            });
        }

        renderRows("ALL");

        // 탭 전환 이벤트
        modalOverlay.querySelectorAll(".tab-btn").forEach(btn => {
            btn.onclick = () => {
                modalOverlay.querySelectorAll(".tab-btn").forEach(b => {
                    b.style.background = "#f1f5f9";
                    b.style.color = b.getAttribute("data-filter") === "RED" ? "#ef4444" : (b.getAttribute("data-filter") === "YELLOW" ? "#d97706" : (b.getAttribute("data-filter") === "GREEN" ? "#059669" : "#333"));
                });
                btn.style.background = "#00b050";
                btn.style.color = "white";
                renderRows(btn.getAttribute("data-filter"));
            };
        });

        // 닫기 이벤트
        const closeModal = () => modalOverlay.remove();
        modalOverlay.querySelector("#modal-close-btn").onclick = closeModal;
        modalOverlay.querySelector("#modal-footer-close-btn").onclick = closeModal;
        modalOverlay.onclick = (e) => { if (e.target === modalOverlay) closeModal(); };

        // CSV 다운로드 이벤트 (UTF-8 BOM 탑재로 엑셀 깨짐 100% 방지)
        modalOverlay.querySelector("#export-csv-btn").onclick = () => {
            const bom = "\uFEFF";
            let csv = "No,리뷰글번호,위험등급,구매자평점,상품명,작성자,작성일,리뷰상세내용,핵심원인,추천조치사항\n";

            data.analyzedList.forEach(item => {
                const safeText = String(item.text).replace(/"/g, '""').replace(/\n/g, ' ');
                const safeProd = String(item.prodName).replace(/"/g, '""');
                csv += `${item.no},"${item.id}","${item.grade}",${item.score},"${safeProd}","${item.author}","${item.date}","${safeText}","${item.rootCause}","${item.action}"\n`;
            });

            const blob = new Blob([bom + csv], { type: "text/csv;charset=utf-8;" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `베베숲_스마트스토어_실시간_리뷰분석_${new Date().toISOString().slice(0, 10)}.csv`;
            a.click();
            URL.revokeObjectURL(url);
        };

        // 클립보드 요약 복사
        modalOverlay.querySelector("#copy-summary-btn").onclick = () => {
            const summaryText = `[🌿 베베숲 스마트스토어 실시간 리뷰 분석 요약]
- 분석 일시: ${new Date().toLocaleString()}
- 총 분석 건수: ${data.total}건 (평균 평점: ★ ${data.avgScore})
- 🚨 RED (안전 긴급 클레임): ${data.redCount}건 (${redRate}%)
- 🟡 YELLOW (품질 이슈 VOC): ${data.yellowCount}건 (${yellowRate}%)
- 🟢 GREEN (만족/칭찬): ${data.greenCount}건 (${greenRate}%)

[주요 품질 이슈 통계]
${Object.entries(data.issueCounts).filter(([k,v]) => v > 0).map(([k,v]) => `• ${k}: ${v}건`).join("\n")}`;

            navigator.clipboard.writeText(summaryText).then(() => {
                alert("📋 요약 리포트가 클립보드에 복사되었습니다! (사내 메신저나 잔디/슬랙에 바로 붙여넣기 하실 수 있습니다.)");
            });
        };
    }

    // ========================================================
    // 🛡️ 스마트스토어 리뷰 정밀 파서 & 엄격 필터링 엔진
    // ========================================================

    // 1. ag-Grid 컬럼 ID 동적 해석
    function resolveAgGridCols(api) {
        let colDefs = [];
        try {
            colDefs = api.getColumnDefs ? api.getColumnDefs() : (api.columnModel?.columnDefs || []);
        } catch(e) {}
        
        let scoreColId = null, prodColId = null, optionColId = null, contentColId = null, replyColId = null;
        for (const c of colDefs) {
            const h = (c.headerName || "").replace(/\s+/g, "");
            const f = c.field || c.colId;
            if (!f) continue;
            const fLower = String(f).toLowerCase();
            if (!scoreColId && (h.includes("평점") || h.includes("별점") || fLower.includes("score") || fLower.includes("point"))) scoreColId = f;
            if (!prodColId && (h.includes("상품명") || h.includes("주문상품") || h.includes("상품정보") || h.includes("구매상품") || h === "상품" || fLower.includes("productname") || fLower.includes("producttitle"))) prodColId = f;
            if (!optionColId && (h.includes("옵션") || h.includes("단품") || h.includes("선택사항") || h.includes("주문선택") || fLower.includes("option"))) optionColId = f;
            if (!contentColId && !/답글|답변|reply|answer/i.test(h + fLower) &&
                (h.includes("리뷰내용") || h === "내용" || /^(?:reviewContent|reviewText|reviewBody|content)$/i.test(f))) contentColId = f;
            if (!replyColId && (h.includes("답글") || h.includes("답변") || fLower.includes("reply") || fLower.includes("answer"))) replyColId = f;
        }
        return { scoreColId, prodColId, optionColId, contentColId, replyColId };
    }

    // 2. HTML Table 컬럼 인덱스 동적 해석
    function resolveTableColIndexes(tableEl) {
        let scoreColIdx = -1, prodColIdx = -1, optionColIdx = -1, contentColIdx = -1, replyColIdx = -1, reviewNoColIdx = -1, displayColIdx = -1;
        if (!tableEl) return { scoreColIdx, prodColIdx, optionColIdx, contentColIdx, replyColIdx, reviewNoColIdx, displayColIdx };
        const ths = Array.from(tableEl.querySelectorAll("thead th, thead td"));
        ths.forEach((th, idx) => {
            const h = (th.innerText || th.textContent || "").replace(/\s+/g, "");
            if (scoreColIdx === -1 && (h.includes("평점") || h.includes("별점"))) scoreColIdx = idx;
            if (prodColIdx === -1 && (h.includes("상품명") || h.includes("주문상품") || h.includes("상품정보") || h.includes("구매상품") || h === "상품")) prodColIdx = idx;
            if (optionColIdx === -1 && (h.includes("옵션") || h.includes("단품") || h.includes("선택사항") || h.includes("옵션정보"))) optionColIdx = idx;
            if (contentColIdx === -1 && (h.includes("리뷰내용") || h === "내용")) contentColIdx = idx;
            if (replyColIdx === -1 && (h.includes("답글") || h.includes("답변"))) replyColIdx = idx;
            if (h === "전시상태") displayColIdx = idx;
            if (reviewNoColIdx === -1 && (h.includes("리뷰글번호") || h.includes("글번호") || h.includes("리뷰번호") || h.includes("번호"))) reviewNoColIdx = idx;
        });
        return { scoreColIdx, prodColIdx, optionColIdx, contentColIdx, replyColIdx, reviewNoColIdx, displayColIdx };
    }

    // AngularJS Scope에서 단일 리뷰 데이터 객체 탐색
    function findReviewObjectFromScope(scope, targetReviewNo = null) {
        if (!scope) return null;

        // 1) scope 자체의 직접 속성 검사
        const propNames = ['item', 'row', 'review', 'data', 'r', 'article', 'reviewItem', 'record', 'orderReview'];
        for (const p of propNames) {
            const obj = scope[p];
            if (obj && typeof obj === 'object') {
                if (obj.reviewContent || obj.productName || obj.channelProductName || obj.reviewScore || obj.reviewNo || obj.reviewScorePoint) {
                    if (!targetReviewNo || String(obj.reviewNo || obj.id || obj.reviewId || "") === String(targetReviewNo)) {
                        return obj;
                    }
                }
            }
        }

        // 2) scope의 모든 사용자 정의 속성 검사
        for (const key of Object.keys(scope)) {
            if (key.startsWith('$')) continue;
            const val = scope[key];
            if (val && typeof val === 'object' && !Array.isArray(val)) {
                if (val.reviewContent || val.productName || val.channelProductName || val.reviewScore || val.reviewNo || val.reviewScorePoint) {
                    if (!targetReviewNo || String(val.reviewNo || val.id || val.reviewId || "") === String(targetReviewNo)) {
                        return val;
                    }
                }
            }
        }

        // 3) 상위 계층 scope 배열(vm.reviewList 등)에서 매칭
        const scopesToCheck = [scope, scope.vm, scope.$parent, scope.$parent?.vm, scope.$parent?.$parent, scope.$parent?.$parent?.vm].filter(Boolean);
        const listNames = ['reviewList', 'items', 'list', 'reviews', 'rows', 'data', 'content', 'reviewDataList'];

        for (const s of scopesToCheck) {
            for (const ln of listNames) {
                const arr = s[ln];
                if (Array.isArray(arr) && arr.length > 0) {
                    if (targetReviewNo) {
                        const found = arr.find(x => x && String(x.reviewNo || x.id || x.reviewId || x.productOrderReviewNo || "") === String(targetReviewNo));
                        if (found) return found;
                    }
                }
            }
        }

        return null;
    }

    // 스마트스토어 화면 전역의 AngularJS Controller에서 로드된 리뷰 원본 배열 수집
    function getGlobalReviewList(preferredDoc = document) {
        if (!window.angular) return [];
        try {
            const docs = [preferredDoc, document];
            try {
                const iframes = document.querySelectorAll("iframe, frame");
                for (let i = 0; i < iframes.length; i++) {
                    const fDoc = iframes[i].contentDocument || iframes[i].contentWindow?.document;
                    if (fDoc && !docs.includes(fDoc)) docs.push(fDoc);
                }
            } catch(e) {}

            const listNames = ['reviewList', 'items', 'list', 'reviews', 'rows', 'data', 'content', 'reviewDataList'];

            for (const doc of docs) {
                const candidateEls = [
                    doc.querySelector(".seller-content"),
                    doc.querySelector("#content"),
                    doc.querySelector("div[ui-view]"),
                    doc.querySelector("div[ng-controller]"),
                    doc.querySelector("table"),
                    doc.body
                ].filter(Boolean);

                for (const el of candidateEls) {
                    const scope = window.angular.element(el).scope();
                    if (!scope) continue;

                    const targets = [scope, scope.vm, scope.$parent, scope.$parent?.vm].filter(Boolean);
                    for (const t of targets) {
                        for (const ln of listNames) {
                            const arr = t[ln];
                            if (Array.isArray(arr) && arr.length > 0) {
                                const first = arr[0];
                                if (first && typeof first === 'object' && (first.reviewNo || first.reviewId || first.reviewContent || first.productName || first.channelProductName)) {
                                    return arr;
                                }
                            }
                        }
                        for (const key of Object.keys(t)) {
                            if (key.startsWith('$')) continue;
                            const val = t[key];
                            if (Array.isArray(val) && val.length > 0) {
                                const first = val[0];
                                if (first && typeof first === 'object' && (first.reviewNo || first.reviewId || first.reviewContent || first.productName || first.channelProductName)) {
                                    return val;
                                }
                            }
                        }
                    }
                }
            }
        } catch(e) {}
        return [];
    }

    // React Fiber 트리에서 컴포넌트 Props/State 데이터 탐색기
    function findReviewFromReactFiber(el) {
        if (!el) return null;
        const elementsToTry = [el, ...Array.from(el.querySelectorAll ? el.querySelectorAll("td, a, span, button") : [])];
        for (const targetEl of elementsToTry) {
            const fiberKey = Object.keys(targetEl).find(k => k.startsWith('__reactFiber') || k.startsWith('__reactInternalInstance'));
            if (!fiberKey) continue;
            let curr = targetEl[fiberKey];
            for (let depth = 0; depth < 15 && curr; depth++) {
                const props = curr.memoizedProps;
                if (props && typeof props === 'object') {
                    for (const key of ['data', 'row', 'item', 'review', 'record', 'rowData', 'original', 'value']) {
                        const obj = props[key];
                        if (obj && typeof obj === 'object') {
                            if (obj.productName || obj.channelProductName || obj.reviewContent || obj.reviewScore || obj.reviewNo) {
                                return obj;
                            }
                        }
                    }
                    if (props.productName || props.channelProductName || props.reviewContent) {
                        return props;
                    }
                }
                const state = curr.memoizedState;
                if (state && typeof state === 'object') {
                    for (const key of ['data', 'row', 'item', 'review', 'record', 'rowData', 'reviews', 'reviewList']) {
                        const obj = state[key];
                        if (obj && typeof obj === 'object') {
                            if (obj.productName || obj.channelProductName || obj.reviewContent || obj.reviewScore) {
                                return obj;
                            }
                        }
                    }
                }
                curr = curr.return;
            }
        }
        return null;
    }

    // 스마트스토어 상단 검색창에 판매자가 직접 입력/선택한 검색 조건 감지
    // 스마트스토어 HTML Table의 1개 행(tr)에 대한 전방위 정밀 데이터 추출기
    function extractSmartStoreRowData(tr, colIndexes, globalList = []) {
        const { scoreColIdx = -1, prodColIdx = -1, optionColIdx = -1, contentColIdx = -1, replyColIdx = -1, reviewNoColIdx = -1, displayColIdx = -1 } = colIndexes || {};
        const tds = Array.from(tr.querySelectorAll("td"));
        const rowText = (tr.innerText || "").replace(/\s+/g, " ");

        // 1. 리뷰글번호(reviewNo) 정밀 추출
        let reviewNo = "";
        if (reviewNoColIdx >= 0 && tds[reviewNoColIdx]) {
            reviewNo = (tds[reviewNoColIdx].innerText || "").trim().replace(/\D/g, "");
        }
        if (!reviewNo) {
            reviewNo = tr.getAttribute("data-review-id") || tr.getAttribute("data-review-no") || "";
        }

        // 2. 데이터 소스 전방위 탐색 (네트워크 스니퍼, React Fiber, AngularJS, 전역 목록)
        let rawItem = null;

        // React Fiber 탐색 (스마트스토어가 React 기반일 경우 memoizedProps에서 추출)
        if (!rawItem) {
            rawItem = findReviewFromReactFiber(tr);
            const rawReviewNo = rawItem?.reviewNo || rawItem?.reviewId || rawItem?.productOrderReviewNo;
            if (reviewNo && String(rawReviewNo || "") !== String(reviewNo)) rawItem = null;
        }

        // 2-C. AngularJS Scope 탐색
        if (!rawItem) {
            const win = tr.ownerDocument?.defaultView || window;
            const ng = win.angular || window.angular;
            if (ng) {
                try {
                    const elsToTry = [tr, ...tr.querySelectorAll("a, td, span, button, input")];
                    for (const el of elsToTry) {
                        const s = ng.element(el).scope();
                        if (s) {
                            rawItem = findReviewObjectFromScope(s, reviewNo);
                            if (rawItem) break;
                        }
                    }
                } catch(e) {}
            }
        }

        // 2-D. globalList 탐색
        if (!rawItem && Array.isArray(globalList) && globalList.length > 0) {
            if (reviewNo) {
                rawItem = globalList.find(x => x && String(x.reviewNo || x.id || x.reviewId || x.productOrderReviewNo || "") === String(reviewNo));
            }
        }

        const prodName = extractProductName(rawItem, tr, null, prodColIdx);
        const optionInfo = extractOptionInfo(rawItem, tr, null, optionColIdx);
        const reviewText = extractReviewContent(rawItem, tr, null, contentColIdx);
        const score = extractReviewScore(rawItem, tr, null, scoreColIdx);

        const replyStatus = readReplyState(tds[replyColIdx], null, rawItem, tr);

        return {
            reviewNo,
            prodName,
            optionInfo,
            reviewText,
            score,
            isHidden: /블라인드|비노출/.test(tds[displayColIdx]?.textContent || ""),
            isNormalDisplay: (tds[displayColIdx]?.textContent || "").trim() === "정상",
            isAnswered: replyStatus === "registered",
            replyStatusKnown: replyStatus !== null,
            isReplyRegistered: replyStatus === "registered",
            hasFullReviewText: Boolean(rawItem && reviewText && [
                rawItem, rawItem.review, rawItem.productOrderReview
            ].some(item => item && [
                "reviewContent", "content", "reviewBody", "reviewText", "contents",
                "comment", "detailContent", "productReviewContent"
            ].some(field => typeof item[field] === "string" && item[field].trim() === reviewText))),
            rawItem,
            rowText
        };
    }

    function parseReviewScore(value) {
        if (typeof value !== "string" && typeof value !== "number") return null;
        const text = String(value).trim();
        const fraction = text.match(/^(?:총\s*)?5\s*점\s*만점(?:에|\s*중)?\s*([1-5])\s*점?$/) ||
                         text.match(/^([1-5])\s*(?:점\s*)?\/\s*5\s*점?$/);
        if (fraction) return Number(fraction[1]);
        const points = text.match(/^(?:(?:평점|별점)\s*[:：]?\s*)?([1-5])(?:\.0+)?\s*점?$/);
        if (points) return Number(points[1]);
        const stars = text.match(/^(★{1,5})(☆{0,4})(?:\s*([1-5])\s*점?)?$/);
        if (!stars || stars[1].length + stars[2].length > 5) return null;
        return !stars[3] || Number(stars[3]) === stars[1].length ? stars[1].length : null;
    }

    function extractReviewScore(d, rowElOrTr, scoreColId, scoreColIdx, api, node, renderedCell) {
        const scores = [];
        if (api && node && scoreColId) {
            try { scores.push(parseReviewScore(api.getValue(scoreColId, node))); } catch(e) {}
        }

        const fields = [
            "reviewScorePoint", "evaluationPoint", "reviewScore", "starScore", "score",
            "point", "reviewPoint", "rating", "starRating", "reviewStarPoint"
        ];
        for (const source of [d, d?.review, d?.productOrderReview]) {
            if (!source) continue;
            for (const field of fields) scores.push(parseReviewScore(source[field]));
        }

        let cell = renderedCell;
        if (!cell && scoreColIdx >= 0) {
            cell = rowElOrTr?.querySelectorAll("td, .ag-cell")[scoreColIdx];
        } else if (!cell && scoreColId) {
            cell = rowElOrTr?.querySelector('[col-id="' + scoreColId + '"]');
        }
        if (cell) {
            scores.push(parseReviewScore(cell.innerText || cell.textContent));
            for (const label of cell.querySelectorAll(".score, .point, .rating, .blind, [class*='star'], span, strong")) {
                scores.push(parseReviewScore(label.innerText || label.textContent));
            }
            scores.push(parseReviewScore(cell.querySelector("input[type='radio']:checked")?.value));
        }

        const knownScores = new Set(scores.filter(score => score !== null));
        return knownScores.size === 1 ? knownScores.values().next().value : null;
    }

    // 4. 상품명 및 옵션명 정밀 추출기 (리뷰 본문 텍스트와 절대 섞이지 않도록 격리)
    function extractProductName(d, rowElOrTr, prodColId, prodColIdx, api, node) {
        if (api && node && prodColId) {
            try {
                const val = api.getValue(prodColId, node);
                if (val && typeof val === 'string' && val.trim()) return val.trim();
                if (val && typeof val === 'object') {
                    const p = val.productName || val.channelProductName || val.name || val.title;
                    if (p && typeof p === 'string' && p.trim()) return p.trim();
                }
            } catch(e) {}
        }

        if (d && typeof d === 'object') {
            const prodFields = [
                'productName', 'channelProductName', 'productTitle', 'channelProductTitle',
                'channelProductDisplaySummary', 'channelItemName', 'itemName', 'itemTitle',
                'productDisplaySummary'
            ];
            for (const f of prodFields) {
                if (d[f] && typeof d[f] === 'string' && d[f].trim()) return d[f].trim();
            }
            if (d.productOrderReview?.productName) return String(d.productOrderReview.productName).trim();
            if (d.productOrderReview?.channelProductName) return String(d.productOrderReview.channelProductName).trim();
            if (d.productOrderReview?.productTitle) return String(d.productOrderReview.productTitle).trim();
            if (d.productOrder?.productName) return String(d.productOrder.productName).trim();
            if (d.productOrder?.channelProductName) return String(d.productOrder.channelProductName).trim();
            if (d.originProduct?.productName) return String(d.originProduct.productName).trim();
            if (d.review?.productName) return String(d.review.productName).trim();
            if (d.channelProduct?.name) return String(d.channelProduct.name).trim();
        }

        if (rowElOrTr) {
            let cell = null;
            if (prodColIdx >= 0 && rowElOrTr.querySelectorAll) {
                const cells = Array.from(rowElOrTr.querySelectorAll("td, .ag-cell"));
                if (cells[prodColIdx]) cell = cells[prodColIdx];
            } else if (prodColId && rowElOrTr.querySelector) {
                cell = rowElOrTr.querySelector(`[col-id="${prodColId}"]`);
            }
            if (cell) {
                const titleAttr = cell.getAttribute("title") || cell.querySelector("[title]")?.getAttribute("title");
                if (titleAttr) return titleAttr.trim();
                const txt = (cell.innerText || cell.textContent || "").trim();
                if (txt) return txt;
            }
        }

        return "";
    }

    function extractOptionInfo(d, rowElOrTr, optionColId, optionColIdx, api, node) {
        if (api && node && optionColId) {
            try {
                const val = api.getValue(optionColId, node);
                if (val && typeof val === 'string' && val.trim()) return val.trim();
            } catch(e) {}
        }

        if (d && typeof d === 'object') {
            const optFields = [
                'channelProductOption', 'productOption', 'optionInfo',
                'channelProductDisplaySummary', 'productDisplaySummary',
                'itemOption', 'optionName'
            ];
            for (const f of optFields) {
                if (d[f] && typeof d[f] === 'string' && d[f].trim()) return d[f].trim();
            }
            if (d.productOrderReview) {
                for (const f of optFields) {
                    if (d.productOrderReview[f] && typeof d.productOrderReview[f] === 'string' && d.productOrderReview[f].trim()) {
                        return d.productOrderReview[f].trim();
                    }
                }
            }
            if (d.productOrder) {
                for (const f of optFields) {
                    if (d.productOrder[f] && typeof d.productOrder[f] === 'string' && d.productOrder[f].trim()) {
                        return d.productOrder[f].trim();
                    }
                }
            }
        }

        if (rowElOrTr) {
            let cell = null;
            if (optionColIdx >= 0 && rowElOrTr.querySelectorAll) {
                const cells = Array.from(rowElOrTr.querySelectorAll("td, .ag-cell"));
                if (cells[optionColIdx]) cell = cells[optionColIdx];
            } else if (optionColId && rowElOrTr.querySelector) {
                cell = rowElOrTr.querySelector(`[col-id="${optionColId}"]`);
            }
            if (cell) {
                const titleAttr = cell.getAttribute("title") || cell.querySelector("[title]")?.getAttribute("title");
                if (titleAttr) return titleAttr.trim();
                const txt = (cell.innerText || cell.textContent || "").trim();
                if (txt) return txt;
            }
        }

        return "";
    }

    // 5. 리뷰 본문(내용) 정밀 추출기 (말줄임표 제거 및 온전한 원문 수집)
    function extractReviewContent(d, rowElOrTr, contentColId, contentColIdx, api, node) {
        // 1) node.data 객체에서 텍스트 수집 (최장 문자열 우선 채택)
        if (d && typeof d === 'object') {
            const candidates = [];
            const contentFields = [
                'reviewContent', 'content', 'reviewBody', 'reviewText',
                'contents', 'comment', 'detailContent', 'productReviewContent'
            ];
            for (const f of contentFields) {
                if (d[f] && typeof d[f] === 'string' && d[f].trim()) candidates.push(d[f].trim());
            }
            if (d.review && typeof d.review === 'object') {
                for (const f of contentFields) {
                    if (d.review[f] && typeof d.review[f] === 'string') candidates.push(d.review[f].trim());
                }
            }
            if (d.productOrderReview && typeof d.productOrderReview === 'object') {
                for (const f of contentFields) {
                    if (d.productOrderReview[f] && typeof d.productOrderReview[f] === 'string') candidates.push(d.productOrderReview[f].trim());
                }
            }
            if (candidates.length > 0) {
                candidates.sort((a, b) => b.length - a.length);
                return candidates[0];
            }
        }

        // 2) ag-Grid API로 셀 값 조회
        if (api && node && contentColId) {
            try {
                const val = api.getValue(contentColId, node);
                if (val && typeof val === 'string' && val.trim()) return val.trim();
            } catch(e) {}
        }

        // 3) DOM 엘리먼트 및 AngularJS Scope 탐색
        if (rowElOrTr) {
            // AngularJS scope에서 원본 row 객체 탐색
            if (!d && window.angular) {
                try {
                    const scope = window.angular.element(rowElOrTr).scope();
                    const rowData = scope?.row || scope?.data || scope?.item || scope?.review;
                    if (rowData && typeof rowData === 'object') {
                        const contentFields = ['reviewContent', 'content', 'reviewBody', 'reviewText', 'contents', 'comment'];
                        for (const f of contentFields) {
                            if (rowData[f] && typeof rowData[f] === 'string' && rowData[f].trim().length > 15) {
                                return rowData[f].trim();
                            }
                        }
                    }
                } catch(e) {}
            }

            let cell = null;
            if (contentColIdx >= 0 && rowElOrTr.querySelectorAll) {
                const cells = Array.from(rowElOrTr.querySelectorAll("td, .ag-cell"));
                if (cells[contentColIdx]) cell = cells[contentColIdx];
            } else if (contentColId && rowElOrTr.querySelector) {
                cell = rowElOrTr.querySelector(`[col-id="${contentColId}"]`);
            }

            if (cell) {
                // DOM 속성 (title, data-content, data-original-title 등)에서 더 긴 원문이 있는지 확인
                for (const el of [cell, ...cell.querySelectorAll("*")]) {
                    for (const attr of ["title", "data-content", "data-original-title", "data-text", "data-tooltip"]) {
                        const v = el.getAttribute?.(attr);
                        if (v && v.length > (cell.innerText || "").length) return v.trim();
                    }
                }
                return (cell.innerText || cell.textContent || "").trim();
            }
        }

        return "";
    }

    // 카테고리 판별 사전 (스킨케어, 세제, 물티슈)
    const skincareKeywords = [
        "로션", "크림", "수딩젤", "수딩밤", "수딩", "바스앤샴푸", "바스&샴푸", "바스", "샴푸", "워시",
        "스킨", "선크림", "선스틱", "선쿠션", "선팩트", "선케어", "클렌저", "클렌징", "오일",
        "베이비오일", "마사지오일", "파우더로션", "수딩파우더", "파우더", "립밤", "스틱밤", "탑투토",
        "탑투토워시", "소프트너", "아토에코", "모이스처", "바디워시", "헤어워시", "인텐시브", "포밍워시",
        "버블워시", "너리싱", "엠플", "세럼", "자외선차단", "베이비로션", "베이비크림", "보습크림"
    ];

    const detergentKeywords = [
        "세탁세제", "섬유유연제", "유연제", "젖병세정제", "젖병세정", "젖병세제", "주방세제", "식기세척기",
        "식기세척", "식기세정", "캡슐세제", "얼룩제거제", "얼룩제거", "표백제", "산소계표백제", "산소계",
        "과탄산소다", "과탄산", "베이킹소다", "구연산", "세탁비누", "아기비누", "유아비누", "비누",
        "토이클리너", "살균소독", "소독스프레이", "소독수", "소독제", "베베숲홈", "베베숲 홈", "세제"
    ];

    const wipesKeywords = [
        "물티슈", "비데티슈", "손입티슈"
    ];

    // 판매 상품명에서 품목명이 빠진 물티슈 규격. 브랜드·라인·규격이 모두 일치할 때만 사용한다.
    const labeledWipesProducts = new Set([
        "베베숲 시그니처 블루 32매 슬림 캡 12팩",
        "베베숲 라이트 20매 휴대 캡 16팩",
        "베베숲 프리미어 20매 휴대 캡 12팩",
        "베베숲 카밍플러스 70매 캡 10팩 / 75평량",
        "베베숲 시그니처 그린 20매 휴대 캡 12팩",
        "베베숲 시그니처 블루 에코 20매 휴대 12팩 캡 생분해 원단",
        "베베숲 센시티브 20매 휴대 캡 12팩",
        "베베숲 제로 플레인 20매 휴대 캡 16팩",
        "베베숲 시그니처 위드블루 70매 캡 10팩",
        "베베숲 제로 플레인 80매 캡 20팩",
        "베베숲 시그니처 위드 레드 70매 캡 5팩+5팩",
        "베베숲 프리미어 70매 캡 10팩",
        "베베숲 센시티브 36매 슬림 캡 12팩",
        "베베숲 라이트 80매 캡 20팩",
        "베베숲 시그니처 위드 블루 70매 캡 5팩+5팩",
        "베베숲 시그니처 블루 70매 리필 10팩_"
    ].map(name => name.replace(/\s+/g, "")));

    function isBebesupCommonAccessory(productName) {
        const name = productName.toLowerCase().replace(/\s+/gu, "")
            .replace(/^(?:\[[^\]]+\]|\(n멤버십무료배송\))+/gu, "");
        return /^(?:베베숲(?:울트라와이드페이스타[올월]|개별포장일회용수건)|헬로프로젝트온오프스팀아이마스크)/u.test(name);
    }

    function classifyCommonAccessoryReview(score, text, hasFullReviewText) {
        const body = text.replace(/\s+/gu, " ")
            .replace(/(?:먼지\s*날리지\s*않을까|작지\s*않을까)\s*했는데[.\s…]*전혀요/gu, " ")
            .replace(/(?:얼굴\s*피부\s*때문에\s*너무\s*스트레스\s*받아서|아이\s*얼굴에\s*자꾸\s*여드름이\s*나서)(?=[^.!?。]{0,16}(?:구매|써\s*보려고))/gu, " ")
            .replace(/먼지(?:가|도)?\s*(?:없고요|안\s*나고)|개별로\s*포장(?:되|되어)\s*있는\s*게\s*(?:맘|마음)에\s*들어서/gu, " ")
            .replace(/너무\s*비싼\s*거\s*사도\s*부담인데\s*딱\s*좋아요/gu, " 딱 좋아요 ");
        const compact = body.replace(/\s+/gu, "");
        if (/(?:다만|아쉽|불편해|너무짧|비싸(?:요|서|네)|비싼감|본인이사기엔아까|한번쓰기너무아깝기는|(?:배송|도착)[^.!?。]{0,15}(?:늦었|느렸)|2년도더된|환불|반품|교환|사용후[^.!?。]{0,20}(?:트러블|따갑|발진))/u.test(compact)) {
            return "excluded";
        }

        const selected = classifyFirstPassReview(score, body, hasFullReviewText);
        if (selected === "auto" || selected === "purchase") return "purchase";
        if (selected === "excluded" || score < 4 || !hasFullReviewText && /(?:\.{3}|…)$/u.test(text)) return selected;

        const usesProduct = /잘(?:써요|쓰고|사용했)|촉감(?:이)?부드러워|부드럽고|편해요|좋은거같아요|품질도좋|아주쫗아요|잘(?:쓸게요|쓸께요|써볼께요)|써봣어요(?:[.!]?촉감)|(?:구성|크기|두께|촉감)[^.!?。]{0,10}좋|(?:넓|도톰|두툼|촉촉)[^.!?。]{0,15}(?:좋|편|만족)/u;
        const purchaseIntent = /(?:구매|주문|구비|사봤|사봣|미리준비|재주문)|(?:여행|해외)[^.!?。]{0,12}(?:써볼|쓰려구|쓰려고|가져가)/u;
        return usesProduct.test(compact) || purchaseIntent.test(compact) ? "purchase" : "review";
    }

    function classifyProductCategory(prodName, optionInfo = "") {
        const name = prodName.toLowerCase().replace(/\s+/g, "");
        const option = optionInfo.toLowerCase().replace(/\s+/g, "");
        const matches = (value, keywords) => keywords.some(keyword => value.includes(keyword.replace(/\s+/g, "")));
        const skincare = matches(name, skincareKeywords);
        const detergent = matches(name, detergentKeywords);
        const skuName = name.replace(/^(?:\[[^\]]+\]|\(n멤버십무료배송\))+/gu, "");
        const wipes = matches(name, wipesKeywords) || labeledWipesProducts.has(skuName) || isBebesupCommonAccessory(prodName);
        const skincareOption = matches(option, skincareKeywords);
        const detergentOption = matches(option, detergentKeywords);

        if (skincare && !detergent && !wipes && !detergentOption) return "SKINCARE";
        if (detergent && !skincare && !wipes && !skincareOption) return "DETERGENT";
        if (wipes && !skincare && !detergent && !skincareOption && !detergentOption) return "WIPES";
        return null;
    }

    // 강력 부정어 및 컴플레인 사전 (전면 보강)
    const badWords = [
        // 🚨 1. 안전성/위생/피부 중대 이슈 (RED)
        "발진", "두드러기", "가려", "간지", "붉", "빨갛", "알레르기", "트러블", "피부염", "아토피",
        "병원", "피부과", "부작용", "따가", "따끔", "뒤집", "안맞아", "안맞네", "안 맞", "화상", "진물",
        "곰팡이", "이물질", "이물", "벌레", "악취", "냄새 심", "이상한 냄새", "썩", "변질", "침전",
        "더러", "오염", "얼룩", "재고", "먼지", "찝찝", "찜찜", "소송", "고발", "신고",

        // 🟡 2. 중고/반품의심/개봉/포장 불량/변색/박스 파손 (DEFECT & PACKAGING)
        "반품된", "반품된걸", "반품된거", "반품 건", "반품건", "반품 제품", "반품제품", "반품",
        "새거가 아닌", "새것이 아닌", "새상품이 아닌", "새제품이 아닌", "새거 아니", "새것 아니",
        "중고", "누가 쓰던", "사용 흔적", "개봉된", "개봉 흔적", "뜯어진", "뜯겨", "재포장",
        "변색", "하얗게 변", "누렇게", "색이 변", "포장지", "포장 불량", "포장상태", "포장 상태", "포장 엉망", "포장이 엉망",
        "깨끗하지 못", "깨끗하지 않", "지워지지", "안 지워", "안지워", "주의부탁", "주의 부탁", "주의해주", "주의해 주", "배송에 이런",
        "박스 파손", "박스파손", "박스 찢", "박스가 찢", "박스가 터", "박스 터", "박스 찌그", "박스가 찌그", "박스 구겨", "박스가 엉망", "박스 뜯", "박스 개봉",
        "외박스 파손", "상자 파손", "상자 터", "상자 찌그", "테이프 뜯",

        // 🟡 3. 제품 하자/캡/원단/재단/실밥/수분/제조일 (DEFECT & QUALITY)
        "헐거", "열려있", "열려서", "열려", "안닫", "안 닫", "뚜껑 헐", "뚜껑 부러", "뚜껑 깨", "뚜껑 안",
        "캡이 헐", "캡 헐", "캡 열", "캡 안", "캡 부러", "캡 깨", "캡 불량", "스티커",
        "마름", "말라있", "말라서", "말라", "마르", "물기 부족", "물기 없", "물기 마", "물기 적", "수분 부족", "수분 없", "수분이 좀", "수분 아쉽", "건조",
        "뒤집어서", "뒤집어 쓰", "뒤집어쓰",
        "터져", "터짐", "찌그러", "찢어", "찢김", "구멍", "불량", "파손",
        "새서", "새어", "흘러", "샜", "흘러나",
        "재단", "재단 불량", "재단이 아쉽", "실처럼", "실밥", "올 풀림", "올풀림", "마감 불량", "마감 아쉽", "마감이 아쉽", "깔끔하지 않", "원단 불량", "원단이 깔끔",
        "제조일", "제조일자", "생산일자", "제조년월", "오래된", "유통기한 임박", "유통기한",
        "너무 작", "사이즈 작", "사이즈 아쉽", "크기 작", "너무 얇", "두께 아쉽", "두께 얇", "얇아", "얇네", "비쳐", "비침",
        "거칠", "까칠", "끈적", "딸려나",

        // 🟡 4. 구매 만류 / 비추천 / 후회 / 교환·환불 희망 (RECOMMENDATION & CS)
        "패스 하", "패스하", "패스합", "패스요", "패스 권", "패스 추천", "패스하세요", "패스 하세요", "패스", "그냥 패스",
        "두꺼운 걸 찾", "두꺼운 거 찾", "두꺼운거 찾", "두꺼운걸 찾",
        "사지 마", "사지마", "사지마세요", "사지 마세요", "구매하지 마", "구매 비추", "비추", "비추천",
        "살 걸", "살걸", "살 걸 그", "살걸그", "괜히 샀", "괜히 삿", "후회", "차라리", "실망", "돈 아깝", "돈아깝", "돈 버렸", "돈버렸",
        "교환하고 싶", "교환 원", "교환 요청", "교환 부탁", "환불하고 싶", "환불 원", "환불 요청", "환불 부탁",
        "뜯지만 않았다면", "개봉만 안", "뜯지만 안",

        // 🚚 5. 배송/서비스/교환/환불/극단 부정 (SERVICE & EXTREME)
        "배송 느려", "배송 늦", "배송이 느", "배송이 늦", "배송 지연", "배송지연", "택배 느", "택배 늦", "느려요", "느림", "늦게", "늦음", "늦네",
        "안옴", "안왔", "안 왔", "누락", "오배송", "배송 오류", "배송오류",
        "교환", "환불", "반품", "취소", "불친절", "항의", "어이없", "어이 없", "화나", "황당", "기분 나", "기분나", "불만",
        "최악", "쓰레기", "다시는", "다신", "사기", "사기꾼", "장사 이따위", "다신 안", "다시는 안",
        "횡포", "차별", "상술", "배신", "사악", "창렬", "사용불가", "사용삭제", "막아버", "할인율 변경", "혜택 축소", "가격 인상", "가격 비싸", "너무 비싸", "비싸요",

        // ⚠️ 6. 3점 애매/아쉬움/실망 표현 (AMBIVALENT)
        "별로", "아쉽네", "아쉽습", "아쉬워", "아쉬움", "아쉽", "그냥 그래", "그냥그래", "그닥", "그저 그", "그저그", "보통이에", "애매", "글쎄", "글쎄요",
        "재구매는 안", "재구매 안", "재구매 의사 없", "다시 안", "효과 없", "효과가 없", "효과는 없", "효과 못", "효과가 안"
    ];

    function getReviewExclusion(score, reviewText, hasFullReviewText = false) {
        if (score === 1 || score === 2) return "lowScore";
        if (![3, 4, 5].includes(score) || !reviewText || (!hasFullReviewText && /(?:\.{3}|…)$/u.test(reviewText))) return "unreadable";

        const text = reviewText.replace(/\s+/g, " ");
        if (hasDirectReviewComplaint(text)) return "complaint";
        const issueText = getReviewIssueText(text).replace(
            /(?:누락(?:이나|과|도|이)?\s*(?:파손|터짐)|파손|터짐)(?:도|이)?\s*(?:없이|없어서)(?=[\s.!?,。]|$)|얼룩(?:을|도)?\s*잘\s*닦(?:여요|입니다|습니다)|포장지(?:도|가|는)?\s*(?:산뜻하고|산뜻해|고급스럽고|고급지고|예뻐요)|스티커\s*문구(?:도|가|는)?\s*(?:너무\s*)?(?:마음|맘)에\s*들(?:어요|었습니다)|뒤집어\s*(?:보관해요|보관합니다|놓아요)(?=[\s.!?,。ㅎㅋ]|$)/gu,
            " "
        );
        if (/불편해|힘(?:이)?\s*많이\s*들|장수[^.!?。]{0,12}늘(?:려|릴)|(?:좀\s*|생각보다\s*)얇(?:았|은데|지만)|크기(?:가|는)?\s*(?:더\s*)?작|비싸지만|가격(?:은|이)?\s*(?:좀\s*)?부담|얇은\s*편입니다|물이\s*점점\s*많|속은\s*기분/u.test(issueText)) return "complaint";
        if (getSpecificComplaint(issueText) || badWords.some(word => issueText.includes(word))) return "complaint";
        if (/얇은\s*편이고|얇긴\s*한데|향이\s*좀\s*있|향이[^.!?。]{0,18}무향이\s*좋|캡\s*없는\s*상품(?:도|이)?\s*나왔으면|가격이\s*부담|가격대(?:가|는)?\s*(?:(?:좀|너무)\s*)?비(?:싸|싼|쌉)|가격대(?:는|가)\s*있(?:지만|긴\s*해)|찾아서\s*사(?:는\s*게|기가)\s*어렵/u.test(issueText)) return "complaint";
        if (/만족스럽지|만족하지\s*않|불만족|좋지는?\s*않|좋지\s*못|추천하지\s*않|추천\s*안|(?:마음|맘)에\s*(?:안\s*들|들지\s*않)|기대\s*(?:이하|만큼은?\s*아니)|(?:뽑기|꺼내기|쓰기|사용하기)(?:가|는)?\s*(?:힘들|어렵|불편)|(?:배송|택배|도착)[^.!?。]{0,35}(?:(?:며칠|몇\s*주|일주일|[3-9]\s*일)(?:이나|씩)?\s*기다|너무\s*오래\s*걸)/u.test(text)) {
            return "complaint";
        }
        if (score === 3 && (Array.from(text.match(/[\p{L}\p{N}]/gu) || []).length < 5 ||
            /보통|무난|그럭저럭|나쁘지|긴\s*(하지만|한데)|지만|다만/u.test(text))) return "notPraise";
        if (/아직\s*(?:사용\s*전|사용하진\s*않|써\s*보지\s*않)|써\s*보고\s*좋으면|상세한\s*판단은\s*다음/u.test(text)) return "notPraise";

        const positive = /좋아요|좋네요|좋습니다|좋았|좋고|좋은\s*거\s*같|만족|추천해|추천합니다|잘\s*(?:쓰|쓸|사용|닦)|(?:마음|맘)에\s*들|배송(?:이|도)?\s*빠르|부드러워|부드럽습니다|촉촉해|최고|훌륭|정착/u;
        if (positive.test(text) || (score === 3 && hasThreeStarPraise(text.replace(/\s+/gu, "")))) return null;
        if (score >= 4 && /마르지\s*않(?:고|아서)[^.!?。]{0,12}편해요/u.test(text)) return null;
        if (score >= 4 && /(?:마음|맘)에\s*드(?:니|네요)|(?:마음|맘)에\s*듭니다|좋아용|조아요|좋어요|좋아해요|추천드려|향(?:이|도)?\s*(?:(?:넘|너무|정말|매우)\s*)?좋아서|(?:쓰기|사용하기|다니기|뽑혀서)\s*편(?:한|해요)|계속\s*(?:사용|쓰)|늘\s*사용|(?:몇|\d+)\s*년째[^.!?。]{0,18}(?:쓰|사용)|애용|필수[템품탬]|다시\s*주문|매번\s*(?:주문|쓰)|다음에\s*또\s*이용|가성비[^.!?。]{0,15}이만한게\s*없|좋은\s*물티슈/u.test(text)) return null;
        if (score >= 4 && /굿|재구매|늘\s*쓰|항상\s*(?:쓰|사|구매)|꾸준히\s*(?:쓰|사용|구매)|믿고\s*(?:쓰|사|구매)|또\s*(?:살|시킬|구매|주문)|계속\s*구매|이것만\s*사용|(?:베베숲만|이거만)\s*써|자주\s*사는|결국\s*여기로\s*돌아|쟁여템|배송(?:이|도)?\s*(?:(?:엄청|진짜|정말|너무)\s*)?(?:빠르|빨라)|빠른\s*배송\s*감사|좋은\s*(?:상품|제품|사이즈)|제품도\s*좋|좋으네요|좋아여|좋[다아]\s*하시|좋아하세요|좋다고\s*하네|(?:패키지|디자인)(?:가|이)?\s*(?:참\s*)?(?:이쁘|예쁘)|마음이\s*편|(?:마음|맘)에\s*드네|도톰하고|두께도\s*(?:도톰|적당|괜찮)|두껍고\s*쓸만|(?:가성비|가격\s*대비)\s*(?:좋|괜찮)|가격(?:도|이)?\s*저렴|잘\s*맞아요|잘\s*샀|편리해요|편합니다|편하고|들고\s*다니기\s*딱|휴대용으로\s*딱|촉촉하게\s*(?:잘|해)|튼튼해요|최신\s*제조\s*상품[^.!?。]{0,35}넉넉하게/u.test(text)) return null;
        if (score >= 4 && /(?:베베숲\s*만|이\s*제품\s*만|이것\s*만|이거\s*만)\s*(?:꾸준히\s*|주문해서\s*)?(?:사용(?:해|합|했|중)|씁니다|써요|썼|쓰(?:고|구|게))|꾸준히\s*써\s*오|(?:\d+\s*번째|두\s*번째)\s*(?:구입|구매)\s*중|항상\s*쟁여\s*두|도톰(?:해요|하니)|촉감(?:이|도)?\s*(?:무척\s*)?좋/u.test(text)) return null;
        return "notPraise";
    }

    // 분석 버튼 클릭 핸들러
    const analyzeBtn = panel.querySelector("#bebesup-analyze-btn");
    analyzeBtn.onclick = async () => {
        if (preparingReply) return;
        const api = getGridApi();
        const reviewInfo = findReviewTableInfo();
        if (!api && reviewInfo.rows.length === 0) {
            return alert("⚠️ 스마트스토어 리뷰 목록 테이블을 찾지 못했습니다.\n먼저 [리뷰 관리] 화면에서 검색을 진행해 주세요.");
        }

        analyzeBtn.innerText = "⏳ 전수 분석 중...";
        preparingReply = true;
        analyzeBtn.disabled = true;

        const { scoreColId, prodColId, contentColId } = api ? resolveAgGridCols(api) : {};
        const reviews = [];
        try {
            if (reviewInfo.type === "AG_GRID") {
                await visitReviewPage(reviewInfo, row => reviews.push({
                    id: row.reviewNo || "-",
                    author: row.author || "-",
                    date: row.date || "-",
                    prodName: row.prodName || "베베숲 제품",
                    score: row.score,
                    text: row.reviewText
                }));
            } else if (api && typeof api.forEachNode === "function") {
                api.forEachNode(node => {
                    const d = node.data || {};
                    const rowEl = document.querySelector(`.ag-row[row-id="${node.id}"], .ag-row[row-index="${node.rowIndex}"]`);

                    const score = extractReviewScore(d, rowEl, scoreColId, -1, api, node);
                    const prodName = extractProductName(d, rowEl, prodColId, -1, api, node) || "베베숲 제품";
                    const text = extractReviewContent(d, rowEl, contentColId, -1, api, node);

                    reviews.push({
                        id: d.reviewId || d.reviewNo || d.id || "-",
                        author: d.writerMemberId || d.writer || d.memberId || "-",
                        date: d.reviewRegisteredDate || d.regDate || "-",
                        prodName: prodName,
                        score: score,
                        text: text
                    });
                });
            } else if (reviewInfo.rows.length > 0) {
                const globalReviewList = getGlobalReviewList(reviewInfo.doc);
                const { scoreColIdx, prodColIdx, contentColIdx, replyColIdx, reviewNoColIdx } = reviewInfo.table ? resolveTableColIndexes(reviewInfo.table) : {};
                reviewInfo.rows.forEach((tr, idx) => {
                    const rowData = extractSmartStoreRowData(tr, { scoreColIdx, prodColIdx, contentColIdx, replyColIdx, reviewNoColIdx }, globalReviewList);
                    const score = rowData.score;
                    const prodName = rowData.prodName || "베베숲 제품";
                    const text = rowData.reviewText;

                    const idMatch = text.match(/\b\d{9,11}\b/);
                    const dateMatch = (tr.innerText || "").match(/\d{4}\.\d{2}\.\d{2}/);

                    reviews.push({
                        id: rowData.reviewNo || (idMatch ? idMatch[0] : `REV-${idx + 1}`),
                        author: (tr.innerText || "").match(/[a-zA-Z0-9_*]{3,12}/)?.[0] || "-",
                        date: dateMatch ? dateMatch[0] : "-",
                        prodName: prodName,
                        score: score,
                        text: text
                    });
                });
            }

            if (reviews.length === 0) {
                analyzeBtn.innerText = "📊 실시간 AI 분석";
                return alert("⚠️ 현재 화면에 분석할 리뷰가 없습니다. 상단에서 [검색]을 먼저 진행해 주세요!");
            }

            showAnalysisDashboardModal(analyzeReviewData(reviews));
        } catch (error) {
            alert(error.message);
        } finally {
            preparingReply = false;
            analyzeBtn.disabled = false;
            analyzeBtn.innerText = "📊 실시간 AI 분석";
        }
    };

    // ========================================================
    // 🚀 자동 답글 실행 엔진
    // ========================================================
    const runBtn = panel.querySelector("#bebesup-run-btn");
    const catSelect = panel.querySelector("#bebesup-target-cat");
    const modeSelect = panel.querySelector("#bebesup-run-mode");

    function getIdleRunBtnText() {
        if (modeSelect.value === "MANUAL_DRAFT") return "▶ 답글 미리보기";
        if (modeSelect.value === "REVIEW_CURRENT") return "현재 검색 리뷰 검수";
        if (modeSelect.value === "IMPORT_REVIEWED") return "검수 파일 선택";
        return "▶ 자동 등록 시작";
    }

    let preparingReply = false;
    let isAutoLoopRunning = false;

    const reviewedClear = panel.querySelector("#bebesup-reviewed-clear");
    const reviewedFile = panel.querySelector("#bebesup-reviewed-file");
    let reviewedReviews = null;
    let loadingReviewedFile = false;
    let rememberedReviewedList = false;
    const reviewedStorageKey = "bebesup.reviewed-list.fingerprints.v1";
    const reviewedTextEncoder = new TextEncoder();

    function normalizeReviewedText(value) {
        const entities = { amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", nbsp: " ", hearts: "♥", lsquo: "‘", rsquo: "’", hellip: "…" };
        return value.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/giu, (match, entity) => {
            if (Object.hasOwn(entities, entity)) return entities[entity];
            if (!entity.startsWith("#")) return match;
            const hex = entity[1]?.toLowerCase() === "x";
            const code = Number.parseInt(entity.slice(hex ? 2 : 1), hex ? 16 : 10);
            return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : match;
        }).normalize("NFC").replace(/[\u200B\uFEFF]/gu, "").replace(/\s+/gu, " ").trim();
    }

    function parseReviewedList(rawText) {
        const input = JSON.parse(rawText.replace(/^\uFEFF/u, ""));
        if (input?.format !== "bebesup-reviewed-v1" || !Array.isArray(input.reviews) ||
            input.reviews.length === 0 || input.reviews.length > 10000) {
            throw new Error("베베숲 검수 목록 JSON 형식이 아닙니다.");
        }

        const reviews = new Map();
        for (const item of input.reviews) {
            if (!item || typeof item.reviewNo !== "string" || !/^\d{8,20}$/u.test(item.reviewNo) ||
                reviews.has(item.reviewNo) || ![3, 4, 5].includes(item.score) ||
                !["WIPES", "SKINCARE", "DETERGENT"].includes(item.category) ||
                typeof item.text !== "string" || !item.text.trim() || item.text.length > 20000) {
                throw new Error("중복된 리뷰 번호 또는 유효하지 않은 검수 항목이 있습니다.");
            }
            const text = normalizeReviewedText(item.text);
            if (!text || (item.score === 3 && getReviewExclusion(3, text, true))) {
                throw new Error("본문이 비어 있거나 3점 칭찬 기준을 충족하지 않는 항목이 있습니다.");
            }
            reviews.set(item.reviewNo, { score: item.score, category: item.category, text });
        }
        return reviews;
    }

    async function getReviewedFingerprint(text) {
        const digest = await crypto.subtle.digest("SHA-256", reviewedTextEncoder.encode(text));
        return new Uint8Array(digest).reduce((hex, value) =>
            hex + value.toString(16).padStart(2, "0"), "");
    }

    function restoreReviewedList(storage = localStorage) {
        const input = JSON.parse(storage.getItem(reviewedStorageKey) || "null");
        if (input?.version !== 1 || !Array.isArray(input.reviews) ||
            input.reviews.length === 0 || input.reviews.length > 10000 || !globalThis.crypto?.subtle) return null;
        const reviews = new Map();
        for (const entry of input.reviews) {
            if (!Array.isArray(entry) || entry.length !== 4) return null;
            const [reviewNo, score, category, fingerprint] = entry;
            if (typeof reviewNo !== "string" || !/^\d{8,20}$/u.test(reviewNo) || reviews.has(reviewNo) ||
                ![3, 4, 5].includes(score) || !["WIPES", "SKINCARE", "DETERGENT"].includes(category) ||
                typeof fingerprint !== "string" || !/^[\da-f]{64}$/u.test(fingerprint)) return null;
            reviews.set(reviewNo, { score, category, fingerprint });
        }
        return reviews;
    }

    async function rememberReviewedList(reviews, storage = localStorage) {
        const entries = await Promise.all([...reviews].map(async ([number, item]) =>
            [number, item.score, item.category, item.fingerprint || await getReviewedFingerprint(item.text)]));
        storage.setItem(reviewedStorageKey, JSON.stringify({ version: 1, reviews: entries }));
    }

    async function getReviewedMismatch(row, reviewed, category) {
        if (!reviewed || reviewed.category !== category) return "category";
        if (!row.isNormalDisplay || row.isHidden) return "display";
        if (!row.replyStatusKnown) return "replyStatus";
        if (row.score !== reviewed.score) return "score";
        const text = normalizeReviewedText(row.reviewText || "");
        if (!text || (!row.hasFullReviewText && /(?:\.{3}|…)$/u.test(text))) return "textUnavailable";
        if (hasDirectReviewComplaint(text)) return "textChanged";
        if (row.score === 3 && getReviewExclusion(3, text, row.hasFullReviewText)) return "textChanged";
        if (category === "WIPES" && isBebesupCommonAccessory(row.prodName)) {
            if (classifyCommonAccessoryReview(row.score, text, row.hasFullReviewText) !== "purchase") return "textChanged";
        } else if (reviewed.automatic) {
            const expected = reviewed.replyKind === "purchase" ? "purchase" : "auto";
            if (classifyFirstPassReview(row.score, text, row.hasFullReviewText) !== expected) return "textChanged";
        }
        if (reviewed.text !== undefined) {
            if (text === reviewed.text) return null;
            if (!row.hasFullReviewText && reviewed.text.startsWith(text)) return "textUnavailable";
            return "textChanged";
        }
        const fingerprint = await getReviewedFingerprint(text);
        if (fingerprint !== reviewed.fingerprint) return row.hasFullReviewText ? "textChanged" : "textUnavailable";
        return null;
    }

    function showReviewedListState() {
        reviewedClear.hidden = !reviewedReviews;
        modeSelect.value = "AUTO_ALL";
        runBtn.innerText = getIdleRunBtnText();
        runBtn.title = reviewedReviews ?
            `검수 목록 ${reviewedReviews.size}건${rememberedReviewedList ? " · 이 브라우저에 저장됨" : " · 현재 탭에서 사용 중"}` :
            "현재 검색 결과에서 답글 후보를 확인한 뒤 승인합니다.";
    }

    reviewedClear.onclick = () => {
        if (preparingReply || isAutoLoopRunning || loadingReviewedFile) return;
        try {
            localStorage.removeItem(reviewedStorageKey);
        } catch (error) {
            if (rememberedReviewedList) {
                alert("브라우저에 저장된 검수 목록을 삭제하지 못했습니다.");
                return;
            }
        }
        reviewedReviews = null;
        rememberedReviewedList = false;
        showReviewedListState();
    };
    reviewedFile.onchange = async () => {
        const file = reviewedFile.files?.[0];
        reviewedFile.value = "";
        if (!file || preparingReply || isAutoLoopRunning || loadingReviewedFile) return;
        loadingReviewedFile = true;
        try {
            if (file.size > 12_000_000) throw new Error("검수 목록이 너무 큽니다.");
            const parsed = parseReviewedList(await file.text());
            if (preparingReply || isAutoLoopRunning) return;
            reviewedReviews = parsed;
            rememberedReviewedList = false;
            try {
                localStorage.removeItem(reviewedStorageKey);
                await rememberReviewedList(parsed);
                rememberedReviewedList = true;
            } catch (error) {
                console.warn("[베베숲 AI] 검수 목록을 브라우저에 저장하지 못했습니다.", error);
                alert("검수 목록은 이번 탭에서 사용할 수 있습니다. 브라우저 저장이 차단되어 새로고침 후에는 다시 선택해야 합니다.");
            }
            showReviewedListState();
            const counts = { WIPES: 0, SKINCARE: 0, DETERGENT: 0 };
            for (const item of parsed.values()) counts[item.category]++;
            alert(`검수 목록 ${parsed.size}건을 불러왔습니다.\n물티슈 ${counts.WIPES}건 · 스킨케어 ${counts.SKINCARE}건 · 세제 ${counts.DETERGENT}건\n상품군을 선택하고 [자동 등록 시작]을 누르세요.`);
        } catch (error) {
            alert(`검수 목록을 불러오지 못했습니다. ${error.message}`);
        } finally {
            loadingReviewedFile = false;
        }
    };

    try {
        reviewedReviews = restoreReviewedList();
        rememberedReviewedList = Boolean(reviewedReviews);
        if (reviewedReviews) showReviewedListState();
    } catch (error) {
        console.warn("[베베숲 AI] 저장한 검수 목록을 복원하지 못했습니다.", error);
    }

    modeSelect.onchange = () => {
        if (!preparingReply && !isAutoLoopRunning) {
            runBtn.innerText = getIdleRunBtnText();
        }
    };

    // 모든 프레임 및 상위 도큐먼트 통합 수집
    function getAllDocs() {
        const docs = [];
        try { if (window.top && window.top.document && !docs.includes(window.top.document)) docs.push(window.top.document); } catch(e) {}
        try { if (window.parent && window.parent.document && !docs.includes(window.parent.document)) docs.push(window.parent.document); } catch(e) {}
        if (!docs.includes(document)) docs.push(document);
        try {
            const iframes = Array.from(document.querySelectorAll("iframe"));
            for (const ifr of iframes) {
                try {
                    if (ifr.contentDocument && !docs.includes(ifr.contentDocument)) docs.push(ifr.contentDocument);
                } catch(e) {}
            }
        } catch(e) {}
        return docs;
    }

    // 스마트스토어 상단 [검색] 버튼 탐색 함수 (새로고침 없이 다음 목록을 즉시 불러오기 위함)
    function findSearchButton(targetDoc = document) {
        const docs = [targetDoc, ...getAllDocs()].filter((doc, i, all) => doc && all.indexOf(doc) === i);
        for (const doc of docs) {
            const buttons = [...doc.querySelectorAll("button, a.btn, input[type='button'], input[type='submit'], [role='button']")];
            const searchButtons = buttons.filter(button => {
                if (button.disabled || !isVisible(button) ||
                    button.closest("#bebesup-helper-panel, .ag-row, tbody, [role='dialog'], [role='alertdialog'], .modal-content")) return false;
                const label = (button.innerText || button.value || button.textContent || "").replace(/\s+/g, "");
                return /^(?:검색|조회)$/u.test(label);
            });
            if (searchButtons.length === 1) return searchButtons[0];
            if (searchButtons.length > 1) {
                const reviewInfo = findReviewTableInfo();
                if (reviewInfo.doc !== doc || !reviewInfo.table) continue;
                const beforeGrid = searchButtons.filter(button => reviewInfo.table.compareDocumentPosition(button) & 2);
                if (beforeGrid.length === 1) return beforeGrid[0];
            }
        }
        return null;
    }

    async function refreshReviewList(targetDoc = document) {
        const sBtn = findSearchButton(targetDoc);
        if (!sBtn) return false;
        sBtn.focus();
        sBtn.click();
        await sleep(2200);
        return true;
    }

    // 답글 작성 모달의 [등록] 버튼 클릭 및 확인(Confirm) 팝업 자동 승인
    async function submitReplyModal(modalInfo) {
        const { modal, doc } = modalInfo;
        await sleep(500);

        const submitCandidates = Array.from(modal.querySelectorAll("button, a, input[type='button'], input[type='submit'], [role='button'], .btn"));
        const submitBtn = submitCandidates.find(b => {
            if (b.disabled || !isVisible(b)) return false;
            const txt = (b.innerText || b.value || b.textContent || "").trim().replace(/\s+/g, "");
            return txt === "등록" || txt === "저장" || txt === "답글등록" ||
                (txt.includes("등록") && !txt.includes("미등록") && !txt.includes("취소"));
        });
        if (!submitBtn) return { status: "NO_SUBMIT_BUTTON" };

        const win = doc.defaultView || window;
        submitBtn.focus();
        submitBtn.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true, view: win }));
        submitBtn.dispatchEvent(new MouseEvent("mouseup", { bubbles: true, cancelable: true, view: win }));
        submitBtn.click();

        let alreadyAnsweredWarn = false;
        for (let step = 0; step < 15; step++) {
            await sleep(600);
            let clickedConfirm = false;

            const docsToCheck = [doc, document].filter((d, i, arr) => d && arr.indexOf(d) === i);
            for (const d of docsToCheck) {
                const layerCandidates = Array.from(d.querySelectorAll("div.modal, .modal-content, [role='dialog'], [role='alertdialog'], .n-layer-popup, .btn_layer, div[class*='layer_popup'], div[class*='modal'], div[class*='popup']"));
                for (const layer of layerCandidates.reverse()) {
                    if (layer === modal || layer.closest("#bebesup-helper-panel") || !isVisible(layer)) continue;
                    const layerText = (layer.innerText || "").replace(/\s+/g, " ");
                    if (/이미\s*답글|이미\s*작성/.test(layerText)) alreadyAnsweredWarn = true;

                    const confirmBtn = Array.from(layer.querySelectorAll("button, a.btn, input[type='button'], input[type='submit'], [role='button']"))
                        .find(b => {
                            if (b === submitBtn || b.disabled || !isVisible(b) || b.closest("#bebesup-helper-panel")) return false;
                            const txt = (b.innerText || b.value || b.textContent || "").trim().replace(/\s+/g, "");
                            return txt === "확인" || txt === "예" || txt === "네" || txt === "승인";
                        });
                    if (confirmBtn) {
                        confirmBtn.focus();
                        confirmBtn.click();
                        clickedConfirm = true;
                        break;
                    }
                }
                if (clickedConfirm) break;
            }

            if (clickedConfirm) continue;

            const stillOpen = findReplyModalInfo(doc);
            if (!stillOpen) {
                await sleep(500);
                if (alreadyAnsweredWarn) return { status: "ALREADY_ANSWERED_WARN" };
                return { status: "SUBMITTED" };
            }
        }

        if (alreadyAnsweredWarn) return { status: "ALREADY_ANSWERED_WARN" };
        return { status: "SUBMIT_NOT_CLOSED" };
    }

    // 카테고리 표시명 변환 헬퍼 함수
    function getCategoryLabel(cat) {
        if (cat === "SKINCARE") return "스킨케어";
        if (cat === "DETERGENT") return "세제";
        return "전라인 공통(물티슈)";
    }

    // 단일 배치(50개) 처리 함수
    async function prepareReplyBatch(category, visited, options) {
        const { autoSubmit = false, processedReviewNos = null, reviewedList = reviewedReviews, seenReviewedNos, skippedReviewed } = options;
        if (autoSubmit && !reviewedList?.size) return { status: "REVIEWED_LIST_REQUIRED" };
        const catLabel = getCategoryLabel(category);
        // 🌿 물티슈/전라인 전용 정성 공식 답글
        let replyMsg = "안녕하세요. 베베숲입니다. 소중한 리뷰 감사드립니다.\n언제나 아기 피부에 닿는 만큼 더욱 순하고 도톰하게 정성을 담겠습니다.\n궁금한 점이 생기시면 언제든 편하게 말씀해 주세요😊\n앞으로도 만족스러운 경험을 드릴 수 있도록 노력하겠습니다💚";

        if (category === "SKINCARE") {
            // 💧 스킨케어 전용 정성 공식 답글
            replyMsg = "안녕하세요. 베베숲입니다. 소중한 리뷰 감사드립니다.\n우리 아이 피부를 촉촉하고 순하게 지켜줄 수 있도록 늘 엄선된 성분으로 보답하겠습니다.\n궁금한 점이 생기시면 언제든 편하게 말씀해 주세요😊\n앞으로도 만족스러운 경험을 드릴 수 있도록 노력하겠습니다💚";
        } else if (category === "DETERGENT") {
            // 🫧 세제/생활용품 전용 정성 공식 답글
            replyMsg = "안녕하세요. 베베숲입니다. 소중한 리뷰 감사드립니다.\n온 가족 안심 세탁을 위해 깨끗한 세정력과 순한 안심 성분으로 보답하겠습니다.\n궁금한 점이 생기시면 언제든 편하게 말씀해 주세요😊\n앞으로도 만족스러운 경험을 드릴 수 있도록 노력하겠습니다💚";
        }

        const reviewInfo = findReviewTableInfo();
        if (reviewInfo.rows.length === 0) return { status: "WAIT" };

        const selectedReviewNumbers = new Set();
        const candidates = new Map();
        let firstReviewNo = "";

        const BATCH_TARGET_LIMIT = 50;

        const isGrid = reviewInfo.type === "AG_GRID";
        const checked = await visitReviewPage(reviewInfo, async (rowData, checkbox) => {
            const { reviewNo, prodName, optionInfo, reviewText, score, isAnswered } = rowData;
            if (!firstReviewNo && reviewNo) firstReviewNo = reviewNo;

            const detectedCategory = classifyProductCategory(prodName, optionInfo);
            const commonAccessory = detectedCategory === "WIPES" && isBebesupCommonAccessory(prodName);
            const reviewed = reviewedList?.get(reviewNo);
            if (reviewed?.category === category) {
                seenReviewedNos?.add(reviewNo);
                if (rowData.isReplyRegistered) {
                    processedReviewNos?.add(reviewNo);
                    skippedReviewed?.delete(reviewNo);
                    return;
                }
            }
            if (isAnswered || processedReviewNos?.has(reviewNo)) return;

            if (reviewedList) {
                if (reviewed?.category !== category) return;
                const mismatch = detectedCategory !== category ? "category" : await getReviewedMismatch(rowData, reviewed, category);
                if (mismatch) {
                    skippedReviewed?.set(reviewNo, mismatch);
                    return;
                }
            } else if (detectedCategory !== category || rowData.isHidden ||
                (commonAccessory ? !rowData.isNormalDisplay || !rowData.replyStatusKnown ||
                    classifyCommonAccessoryReview(score, normalizeReviewedText(reviewText || ""), rowData.hasFullReviewText) !== "purchase" :
                    getReviewExclusion(score, reviewText, rowData.hasFullReviewText))) {
                return;
            }

            if (!/^\d+$/.test(reviewNo) || (isGrid && !rowData.replyStatusKnown) || !checkbox || checkbox.disabled) {
                skippedReviewed?.set(reviewNo, "selection");
                return;
            }
            skippedReviewed?.delete(reviewNo);

            candidates.set(reviewNo, commonAccessory || reviewed?.replyKind === "purchase" ? "purchase" : "praise");
        });

        const batchKind = [...candidates.values()].includes("praise") ? "praise" : "purchase";
        const batch = [...candidates].filter(([, kind]) => kind === batchKind)
            .slice(0, BATCH_TARGET_LIMIT).map(([reviewNo]) => reviewNo);
        if (batchKind === "purchase") {
            replyMsg = "안녕하세요, 베베숲입니다. 저희 제품을 선택해 주시고 소중한 리뷰를 남겨주셔서 감사합니다. 사용하시면서 궁금하신 점이 생기면 언제든 편하게 문의해 주세요.";
        }

        if (firstReviewNo && visited.has(firstReviewNo)) return { status: "PAGE_REPEAT" };
        if (firstReviewNo) visited.add(firstReviewNo);
        if (batch.length === 0) return { status: "EMPTY", checked, reviewInfo };

        const wanted = new Set(batch);
        await visitReviewPage(reviewInfo, async (row, checkbox) => {
            if (!checkbox || checkbox.disabled) return;
            const eligible = wanted.has(row.reviewNo) && !row.isHidden && !row.isAnswered &&
                !(processedReviewNos && processedReviewNos.has(row.reviewNo)) &&
                classifyProductCategory(row.prodName, row.optionInfo) === category &&
                (reviewedList ? await getReviewedMismatch(row, reviewedList.get(row.reviewNo), category) === null :
                    (category === "WIPES" && isBebesupCommonAccessory(row.prodName) ?
                        row.isNormalDisplay && row.replyStatusKnown &&
                        classifyCommonAccessoryReview(row.score, normalizeReviewedText(row.reviewText || ""), row.hasFullReviewText) === "purchase" :
                        getReviewExclusion(row.score, row.reviewText, row.hasFullReviewText) === null &&
                        (!isGrid || row.replyStatusKnown)));
            if (checkbox.checked !== eligible) checkbox.click();
            if (checkbox.checked && eligible) selectedReviewNumbers.add(row.reviewNo);
        }, "select");
        const selectedCount = selectedReviewNumbers.size;
        if (selectedCount !== batch.length) return { status: "SELECTION_FAILED" };

        if (!autoSubmit) {
            runBtn.innerText = `⏳ [${catLabel}] ${selectedCount}개 작성 중...`;
        }

        // 1. 답글작성 버튼 탐색 (테이블 인근 툴바 및 전역/iframe)
        const replyBtn = findBatchReplyButton(reviewInfo.doc);
        if (!replyBtn) {
            return { status: "NO_BUTTON" };
        }

        await sleep(500);
        replyBtn.focus();
        replyBtn.click();

        let modalInfo;
        for (let attempt = 0; attempt < 30; attempt++) {
            modalInfo = findReplyModalInfo(reviewInfo.doc);
            if (modalInfo) break;
            await sleep(200);
        }
        if (!modalInfo) {
            return { status: "NO_REPLY_FIELD" };
        }

        const { reviewNumbers, textarea: replyBox, doc } = modalInfo;
        if (selectedReviewNumbers.size > 0) {
            const modalNumbers = new Set(reviewNumbers.value.match(/\d+/g) || []);
            if (modalNumbers.size !== selectedCount || [...modalNumbers].some(number => !selectedReviewNumbers.has(number))) {
                return { status: "REVIEW_NUMBER_MISMATCH" };
            }
        }
        const nativeSetter = Object.getOwnPropertyDescriptor(doc.defaultView.HTMLTextAreaElement.prototype, "value")?.set;
        if (!nativeSetter) {
            return { status: "NO_REPLY_FIELD" };
        }
        nativeSetter.call(replyBox, replyMsg);
        replyBox.dispatchEvent(new Event("input", { bubbles: true }));
        replyBox.dispatchEvent(new Event("change", { bubbles: true }));

        if (!autoSubmit) {
            return { status: "READY", count: selectedCount };
        }

        if (options.shouldStop?.()) return { status: "STOPPED" };
        const initialPage = getReviewPager(reviewInfo)?.current || 1;
        const submitResult = await submitReplyModal(modalInfo);
        if (submitResult.status !== "SUBMITTED") return { ...submitResult, reviewInfo };

        runBtn.innerText = `⏳ 답글 등록 여부 확인 중 (${selectedCount}건)`;
        const verification = await confirmRegisteredReviews(selectedReviewNumbers, reviewInfo, initialPage, options.shouldStop);
        for (const num of verification.confirmed) processedReviewNos?.add(num);
        await clearRegisteredReviewSelections(reviewInfo, verification.confirmed);
        const count = verification.confirmed.size;
        const status = verification.restoreFailed || count !== selectedCount ? "REGISTRATION_UNCONFIRMED" : "REGISTERED";
        return { status, count, selectedCount, reviewInfo, verification };
    }

    async function clearRegisteredReviewSelections(submittedPage, confirmedNos) {
        if (!confirmedNos.size) return;
        try {
            const current = findRegistrationTable(submittedPage);
            if (current.doc !== submittedPage.doc) return;
            const grids = new Set([
                submittedPage.type === "AG_GRID" ? submittedPage.table : null,
                current.type === "AG_GRID" ? current.table : null
            ]);
            for (const table of grids) {
                if (!table?.isConnected) continue;
                try {
                    const selected = getGridApi(table)?.getSelectedNodes?.();
                    for (const node of selected || []) {
                        if (confirmedNos.has(getRawReviewNumber(node.data))) node.setSelected?.(false);
                    }
                } catch (error) {
                    console.warn("[베베숲 AI] 그리드 API 선택 해제 실패, 화면에서 재확인", error);
                }
            }
            if (!current.rows.length) return;
            await visitReviewPage(current, (row, checkbox) => {
                if (confirmedNos.has(row.reviewNo) && checkbox?.isConnected && checkbox.checked && !checkbox.disabled) {
                    checkbox.click();
                }
            }, "clear-registered-selection");
        } catch (error) {
            console.warn("[베베숲 AI] 등록 확인된 리뷰의 선택 해제 실패", error);
        }
    }

    function findReviewReplyFilter(doc) {
        const isLabel = label => /^(?:판매자)?(?:답글|답변)(?:등록)?(?:여부|상태)$/u.test(
            (label || "").replace(/\s+/gu, ""));
        const fields = [...doc.querySelectorAll("th, dt, label, legend, [role='radiogroup'], select[aria-label], [aria-label]")].filter(field =>
            !field.closest("#bebesup-helper-panel, .ag-header, .ag-row, [role='dialog']") &&
            isLabel(field.getAttribute("aria-label") || field.textContent));
        const filters = new Map();
        const labelOf = control => (control.getAttribute("aria-label") ||
            [...(control.labels || [])].map(label => label.textContent).join(" ") ||
            control.textContent || control.value || "").replace(/\s+/gu, "");
        const isUnanswered = label => /^(?:(?:판매자)?(?:답글|답변))?(?:미등록|미작성|미답변|미답글|없음|N)$/iu.test(label);
        const isAll = label => /^전체(?:보기)?$/u.test(label);
        const stateOf = option => option && (isUnanswered(labelOf(option)) ? "unanswered" : isAll(labelOf(option)) ? "all" : "other");
        for (const field of fields) {
            const group = field.matches("th, dt") ? field.nextElementSibling :
                field.matches("[role='radiogroup'], select") ? field :
                    field.control?.matches("select") ? field.control : field.closest("fieldset") || field.parentElement;
            if (!group) continue;
            const selects = group.matches("select") ? [group] : [...group.querySelectorAll("select")];
            for (const select of selects) {
                if (select.disabled || !isVisible(select)) continue;
                const choices = [...select.options].filter(option => !option.disabled);
                const all = choices.filter(option => isAll(labelOf(option)));
                const unanswered = choices.filter(option => isUnanswered(labelOf(option)));
                if (all.length !== 1 || unanswered.length !== 1 || !select.selectedOptions[0]) continue;
                filters.set(select, {
                    state: () => stateOf(select.selectedOptions[0]),
                    select: state => {
                        const option = state === "all" ? all[0] : unanswered[0];
                        select.value = option.value;
                        select.dispatchEvent(new (doc.defaultView.Event)("change", { bubbles: true }));
                    }
                });
            }

            const radios = [...group.querySelectorAll("input[type='radio'], [role='radio']")]
                .filter(control => control.matches("input") || !control.querySelector("input[type='radio']"));
            const getSelected = () => radios.find(control => control.checked || control.getAttribute("aria-checked") === "true");
            const enabled = radios.filter(control => !control.disabled && control.getAttribute("aria-disabled") !== "true");
            const all = enabled.filter(control => isAll(labelOf(control)));
            const unanswered = enabled.filter(control => isUnanswered(labelOf(control)));
            if (all.length !== 1 || unanswered.length !== 1 || !getSelected()) continue;
            const native = all[0].matches("input");
            const sameGroup = native ? all[0].name && radios.every(item => item.matches("input") && item.name === all[0].name) :
                radios.every(item => item.matches("[role='radio']") && item.closest("[role='radiogroup']") === all[0].closest("[role='radiogroup']")) &&
                    Boolean(all[0].closest("[role='radiogroup']"));
            if (!sameGroup) continue;
            filters.set(all[0], {
                state: () => stateOf(getSelected()),
                select: state => (state === "all" ? all[0] : unanswered[0]).click()
            });
        }
        return filters.size === 1 ? filters.values().next().value : null;
    }

    async function selectReviewReplyFilter(doc, state) {
        const filter = findReviewReplyFilter(doc);
        if (!filter) return false;
        if (filter.state() === state) return true;
        filter.select(state);
        for (let attempt = 0; attempt < 4; attempt++) {
            if (findReviewReplyFilter(doc)?.state() === state) return true;
            await sleep(150);
        }
        return false;
    }

    async function prepareUnansweredReviewSearch(doc) {
        if (!findSearchButton(doc)) return false;
        if (!await selectReviewReplyFilter(doc, "unanswered")) return false;
        return refreshReviewList(doc);
    }

    async function refreshBatchReviewSearch(doc) {
        const filtered = await prepareUnansweredReviewSearch(doc);
        return { filtered, refreshed: filtered || await refreshReviewList(doc) };
    }

    async function readAnswerColumn(gridInfo, read, shouldStop) {
        const { table, doc } = gridInfo;
        const viewport = [...table.querySelectorAll(".ag-body-horizontal-scroll-viewport, .ag-center-cols-viewport, .ag-body-viewport")]
            .find(element => element.scrollWidth - element.clientWidth > 1);
        if (!viewport) return;
        const original = viewport.scrollLeft;
        const end = viewport.scrollWidth - viewport.clientWidth;
        const step = Math.max(1, Math.floor(viewport.clientWidth * 0.75), Math.ceil(end / 12));
        const render = () => new Promise(resolve => doc.defaultView.requestAnimationFrame(
            () => doc.defaultView.requestAnimationFrame(resolve)));
        let readColumn = false;

        try {
            for (let position = 0; !shouldStop?.() && table.isConnected && viewport.isConnected; position = Math.min(position + step, end)) {
                viewport.scrollLeft = position;
                await render();
                const columns = getRenderedGridColumns(table);
                if (columns.has("리뷰글번호") && columns.has("답글여부")) {
                    const rows = [...getRenderedGridRows(table).keys()];
                    if (rows.length) {
                        await read({ ...gridInfo, columns, rows });
                        readColumn = true;
                    }
                }
                if (readColumn || position === end) break;
            }
        } finally {
            if (viewport.isConnected) {
                viewport.scrollLeft = original;
                await render();
            }
        }
    }

    function findRegistrationTable(previous) {
        const info = findReviewTableInfo();
        if (info.rows.length && info.doc === previous.doc) return info;
        if (previous.type !== "AG_GRID") return info;
        const { doc } = previous;
        // 가로 이동으로 일부 헤더가 가상화되면 등록 확인에 필요한 열로 그리드를 찾는다.
        const visibleReviews = [...doc.querySelectorAll(".ag-root-wrapper")].filter(table => {
            const columns = getRenderedGridColumns(table);
            return isVisible(table) && columns.has("리뷰글번호") && columns.has("답글여부");
        });
        const table = previous.table?.isConnected ? previous.table : visibleReviews.length === 1 ? visibleReviews[0] : null;
        if (!table) return info;
        return {
            ...previous, table, columns: getRenderedGridColumns(table),
            rows: [...getRenderedGridRows(table).keys()]
        };
    }

    async function confirmRegisteredReviews(selectedReviewNumbers, submittedPage, initialPage, shouldStop) {
        const targetDoc = submittedPage.doc;
        let previous = submittedPage;
        const confirmed = new Set();
        const found = new Set();
        const unanswered = new Set();
        const unknownStatus = new Set();
        let restoreFailed = false;
        const done = () => confirmed.size === selectedReviewNumbers.size;
        const scan = async info => {
            if (info.doc !== targetDoc || !info.rows.length) return;
            await visitReviewPage(info, row => {
                if (!selectedReviewNumbers.has(row.reviewNo) || confirmed.has(row.reviewNo)) return;
                found.add(row.reviewNo);
                unanswered.delete(row.reviewNo);
                unknownStatus.delete(row.reviewNo);
                if (row.isReplyRegistered) confirmed.add(row.reviewNo);
                else if (row.replyStatusKnown && !row.isAnswered) unanswered.add(row.reviewNo);
                else unknownStatus.add(row.reviewNo);
            }, "registration");
        };

        const readVisiblePage = async () => {
            try {
                const info = findRegistrationTable(previous);
                if (info.doc !== targetDoc || !info.rows.length) return;
                previous = info;
                await scan(info);
                if (info.type === "AG_GRID" && !done() && (unknownStatus.size > 0 || !info.columns.has("답글여부"))) {
                    await readAnswerColumn(info, scan, shouldStop);
                }
            } catch (error) {
                console.warn("[베베숲 AI] 현재 페이지의 답글 상태 읽기 실패", error);
            }
        };

        const scanRefreshedPages = async () => {
            if (!await refreshReviewList(targetDoc)) return;
            const visited = new Set();
            for (let i = 0; i < Math.min(Math.max(initialPage + 2, 3), 30); i++) {
                const info = findRegistrationTable(previous);
                if (info.doc !== targetDoc || !info.rows.length) return;
                previous = info;
                const key = getVisibleReviewPageKey(info);
                if (!key || visited.has(key)) return;
                visited.add(key);
                await scan(info);
                if (info.type === "AG_GRID" && !done() && (unknownStatus.size > 0 || !info.columns.has("답글여부"))) {
                    await readAnswerColumn(info, scan, shouldStop);
                }
                if (done() || shouldStop?.()) return;
                const pager = getReviewPager(info);
                if (!pager?.next || !await advanceReviewPage(info, pager)) return;
            }
        };

        try {
            await readVisiblePage();
            if (!done() && !shouldStop?.()) {
                await sleep(900);
                await readVisiblePage();
            }
            if (!done() && !shouldStop?.()) {
                const wasUnanswered = findReviewReplyFilter(targetDoc)?.state() === "unanswered";
                if (!wasUnanswered) {
                    await scanRefreshedPages();
                } else if (findSearchButton(targetDoc)) {
                    try {
                        if (await selectReviewReplyFilter(targetDoc, "all")) await scanRefreshedPages();
                    } finally {
                        try {
                            const restored = await selectReviewReplyFilter(targetDoc, "unanswered");
                            restoreFailed = !restored || !await refreshReviewList(targetDoc);
                        } catch (error) {
                            restoreFailed = true;
                            console.warn("[베베숲 AI] 기존 답글 검색 조건 복원 실패", error);
                        }
                    }
                }
            }
        } catch (error) {
            console.warn("[베베숲 AI] 답글 등록 결과 확인 실패", error);
        }
        return {
            confirmed,
            missing: selectedReviewNumbers.size - found.size,
            unanswered: unanswered.size,
            unknownStatus: unknownStatus.size,
            restoreFailed
        };
    }

    async function findAndPrepareReplyBatch(category, options = {}) {
        const visited = new Set();
        let checkedPages = 0;
        let checkedReviews = 0;
        const seenReviewedNos = new Set();
        const skippedReviewed = new Map();
        while (true) {
            if (options.shouldStop?.()) return { status: "STOPPED", checkedPages, checkedReviews };
            const result = await prepareReplyBatch(category, visited, { ...options, seenReviewedNos, skippedReviewed });
            if (result.status !== "EMPTY") return result;
            checkedPages++;
            checkedReviews += result.checked;
            const pager = getReviewPager(result.reviewInfo);
            const summary = { checkedPages, checkedReviews, seenReviewedNos, skippedReviewed, reviewInfo: result.reviewInfo };
            if (!pager) return { status: "PAGER_UNCONFIRMED", ...summary };
            if (!pager.next) return { status: "EMPTY", ...summary };
            if (!options.autoSubmit) {
                runBtn.innerText = "⏳ 다음 페이지에서 답글 후보 찾는 중...";
            }
            if (!await advanceReviewPage(result.reviewInfo, pager)) return { status: "PAGE_CHANGE_FAILED", ...summary };
        }
    }



    function hasDirectReviewComplaint(text) {
        const compact = text.replace(/\s+/gu, "");
        const skinReaction = /(?:얼굴|피부|뺨|볼|손|엉덩이|아기)[^.!?。]{0,22}(?:빨개(?:졌|지|요)|붉어(?:졌|지)|발갛게(?:됐|되)|따가(?:웠|워))|(?:쓰고|사용하고|닦고|닦았는데|닦았더니)[^.!?。]{0,20}(?:빨개졌|붉어졌|두드러기|발진이생겼)/u;
        const stuckCap = /(?:캡|뚜껑|접착|스티커)[^.!?。]{0,32}(?:안떼|안때|떼(?:지|어지)지않|안떨어|안뜯|떼기힘|분리(?:가)?(?:잘)?안|뜨기어렵)|(?:캡|뚜껑)(?:은|는|을|를)?(?:도대체|도다체)?어떻게떼|(?:캡|뚜껑)[^.!?。]{0,20}접착(?:이|은|도)?(?:너무|아주)?세|(?:캡|뚜껑)[^.!?。]{0,45}뜯(?:기|을때)(?:가|는)?(?:너무|많이|좀)?힘들/u;
        const other = /(?:아기|아이)(?:얼굴|피부)?(?:에는|엔|은|가)?안맞(?:는|아|았)|(?:배송|택배|도착)(?:이|은|도)?(?:좀|조금|너무)?(?:느렸|늦었|늦어)|비해(?:서는|서|선)?좀그래|수분(?:량|감)?(?:이|가|은|는)?(?:좀|조금|많이|너무)?(?:부족|없네요)/u;
        return skinReaction.test(compact) || stuckCap.test(compact) || other.test(compact);
    }

    function hasThreeStarPraise(compact) {
        return /빠른(?:배송|발송)(?:감사|만족)|(?:배송|발송)(?:도|이)?(?:정말|진짜)?(?:빠르|빨라|빨랐)|빠르게(?:잘|질)받았|(?:늘|매번|항상)?믿고(?:쓰는|씁니다|써요|주문해요)|(?:항상|늘|매번|꾸준히)(?:즐겨쓰|애용)|필수품(?:입니|이에)|유용하게쓰고/u.test(compact);
    }

    function hasPurchaseContext(compact) {
        const order = "(?:샀|삿|사봤|사봄|사봅|사볼|사보|샀습|구매(?:했|합|하였|해봤|해봐|해보|해봣|해봒|봒|하게됐)|구입(?:했|합|하였|해봤|해봐|해보|함|하게됐)|주문(?:했|합|하였|해봤|해봐|해보|해써|하게됐)|선택(?:했|합|했어)|쟁(?:여|겨)(?:놨|뒀|두|놓)|(?:미리)?준비(?:했|햇|해|해놨))";
        const purpose = "(?:아기용|아가용|아이용|애기용|신생아용|(?:아기|아가|신생아|아이|애기)(?:한테|에게|도)?(?:전용물티슈|물티슈|물티수|바디로션|쓰|쓰려고|사용|위해)|(?:곧)?태어날아기|(?:아기|아가)가태어나서|아기맞이|신생아맞이|출산(?:준비|예정)|출산준비물|조리원|아기준비위해|외출|여행|휴대용|청소용|집안일|사무실|회사에서|어린이집|유치원|부모님|선물|배변훈련|강아지(?:들)?발|생분해(?:가가능한|되는)?원단)";
        const source = "(?:신생아|아기)?[^.!?。]{0,14}(?:유명(?:한|해서|하길래)|추천받|추천이많|좋다고해서|좋다해서|좋다고그러길래|두껍고넓다고해서|성분좋|후기가좋|리뷰가좋|평이좋|랭킹이높|쇼핑에서추천)";
        const purchaseByPurpose = new RegExp(purpose + "[^.!?。]{0,38}" + order, "u");
        const purchaseByReputation = new RegExp(source + "[^.!?。]{0,21}" + order, "u");
        const firstTrial = new RegExp(
            "(?:처음으로|새롭게|다른버전으로|다른라인(?:으로)?|이번에(?:세일|할인)|세일할때|마침라방|필요해서|무향이라서|생분해원단이라)[^.!?。]{0,18}" + order,
            "u"
        );
        const change = /(?:기존에|원래|타브랜드|다른브랜드|쓰던|사용중인|시그니처|블루에코|베베숲|무향)[^.!?。]{0,24}(?:쓰(?:다|다가)|써봤|사용중|사용했|사다(?:가)?)[^.!?。]{0,28}(?:프리미엄|아쿠아|다른라인|처음(?:써|사용)|이번에새롭게|넘어(?:왔|오ㅓㅆ)|바꿨|바꿔|바꾸)|(?:다른|더도톰(?:한|란))(?:것|거|라인)?도?(?:한번)?사(?:볼게요|보려고요|보려구요|보겠습니다)/u;
        const preparation = /애기태아나는준비로[^.!?。]{0,15}쟁였|아주잘받았(?:습니다|어요)[.!?~]*처음쓰는건데|(?:곧)?(?:아기|아가|아이)가?(?:곧)?태어나[^.!?。]{0,15}(?:미리)?(?:쟁여놨|준비해놨)|(?:아기|아가|아이)(?:가)?태어나기전(?:에)?미리준비|애기낳으러가기전에샀|첨시켜보는색깔|부모님댁에보내드렸|잘받았습니다[.!?~]*아직사용전|개봉전인데잘써볼게요/u;
        return purchaseByPurpose.test(compact) || purchaseByReputation.test(compact) ||
            firstTrial.test(compact) || change.test(compact) || preparation.test(compact);
    }

    function classifyFirstPassReview(score, text, hasFullReviewText) {
        if (/세일\s*자주\s*해\s*주세[요여]|또\s*할인\s*해\s*주세[요여]/u.test(text)) return "review";
        const baseline = classifyBaselineReview(score, text, hasFullReviewText);
        if ((baseline !== "review" && baseline !== "excluded") || !text ||
            (!hasFullReviewText && /(?:\.{3}|…)$/u.test(text)) || hasDirectReviewComplaint(text)) return baseline;
        return classifyAdditionalPositiveReview(score, text) ?? baseline;
    }

    function classifyAdditionalPositiveReview(score, text) {
        if (score < 4 || score > 5) return null;
        const compact = text.replace(/\s+/gu, "");
        const context = compact
          .replace(/자극(?:이|도)?없(?:어서|고|이|었(?:어요|습니다))(?=[.!?~,ㅎㅋ👍]|구매|$)|찢어지지않으면서|두장이붙지않고|유통기한이20\d{2}년\d{1,2}월까지로찍혀있어(?=오래두고써도괜찮)|두껍진않지만얇은것도아니어서보통두께|없으면찝찝할정도|혹시얇을까봐걱정했는데/gu," ")
          .replace(/이만한제품없어요|다른제품사용하다가호되게당하고다시돌아왔네요|아기는없지만강아지|실망은안할것[.]?같아요|다른(?:거|물티슈)는?못쓰(?:겠네요|겠어요|거같네요|고|요)|없으면아쉬운물티슈|사용하기괜찮다고하네요|자연스럽게잘뽑혀요/gu," ");
        if (getReviewExclusion(score,context,true)==="complaint") return null;
        const bad = /(?:문의|질문|교환|환불|반품|취소|불만|실망|품절|누락|파손|하자|문의|제발|비싸|부담스|먼지|발진|트러블|두드러기|붉어|가렵|따갑|알레르기|부족|더(?:좋|촉촉|도톰|두껍|부드럽|편하)[^.!?。]{0,10}(?:면|었으면|았으면)|떨어지지않(?:네요|아요)|문제|냄새가심|억지|후회)|(?:부담이(?:돼|되)|잘못왔|찢어졌|손상|고장|눌려|늦(?:네|어|었)|미끌|샜|새서|안뜯|안닦)|(?:다만|근데|그런데|지만|은데)[^.!?。]{0,36}(?:그냥|보통|무난|별로|적거나|덜|작아요|얇|아쉽|않아)|(?:수분|가격|향|크기|두께)[^.!?。]{0,13}(?:부족|강해|부담|비싸)/u;
        if (bad.test(context)) return null;
        const purchase = /(?:유명해서|좋다고해서|평이좋아서|제일믿을수있어서|세일할때|가격이좋길래|가격세일해서|다써서사야지했는데마침|(?:여행|외출|출산|신생아|친정|선물|아기)[^.!?。]{0,10}(?:용|준비|위해|로))[^.!?。]{0,24}(?:샀|구[입매](?:했|합|해|하러)|주문(?:했|합|해)|쟁[여겨]놨)|^(?:처음|첨)사봤어요|^그래도베베숲이니까믿고|^(?:작아서)?(?:외출|여행|휴대)용으로좋아보여요|^아기준비위해쟁겨놧어요|(?:라방|라이브)[^.!?。]{0,15}(?:저렴하게|할인할때)[^.!?。]{0,9}(?:구입|구매|겟했)/u;
        if (/(?:써보고좋으면|좋아보여|아직사용전|처음써보는베베숲라인|잘써볼|편할것같|추천받|다음에.*(?:구매|주문)할것)/u.test(compact) && purchase.test(compact)) return "purchase";
        const praise = /한장씩잘(?:나와|뽑혀|빠져)|잘뽑히고|(?:디자인|패키지|포장지)[^.!?。]{0,17}(?:고급|이쁘|예쁘|깔끔)|(?:고급스런|고급스러운)프리미엄포장지|^실제포장지색상도이쁘네요|처음사용하는데생각보다괜찮은것같아요|괜찮네요|갠찬은거같아요|생각보다도톱하고종아요|훨씬나아요|너무잘써요|(?:사용해본중에|쓰던중에)(?:마음|맘)에드는|(?:필요할때)?한장씩유용하게사용|(?:적당한수분|적당한크기).{0,16}편리함|폭신하고적당히촉촉|부드러운느낌이고|휴대용(?:물티슈|으로)(?:딱|적합)|(?:사이즈|크기)가딱맞|쓴기억[^.!?。]{0,54}너무좋아서|생분해된다고해서쓰고|사용하기정말편해|좋아서자주쓰고있?[잇]?어요|(?:도톰|도툼|두껍)[^.!?。]{0,17}(?:딱이에요|마음에들|맘에들|좋습니다)|(?:아기전용과일반용모두|두제품모두)베베숲사용하고있어요|몇년째사용중|(?:[nN]|\d+)년째사용중인베베숲|(?:아기|우리집|저희집)[^.!?。]{0,10}늘베베숲써요|(?:우리집필수템|가방에항상챙겨서)|가방마다다들어가있|어릴때부터계속썼던|이만한제품없어요|늘믿고씁니다|베베숲말고다른물티슈는못써요|^물티슈는무조건베베숲|^외출용으로너무잘써요|^딱히(?:&hellip;|…|[.])+설명필요없습니다[.!]*good|선물해주니좋아하네요|문안에쟐넣어주셨어요|상품도잘배송되었|저렴하게샀습니다/iu;
        const contextualPraise = /(?:도톰|두껍|촉촉|두툼)[^.!?。]{0,14}(?:괜찮|갠찬|좋|부드러)|(?:꾸준|항상|쭉)[^.!?。]{0,4}(?:이용|사용)[^.!?。]{0,13}(?:최고|쵝)|(?:물티슈|제품)[^.!?。]{0,10}(?:이거로|이걸로)정착|기존에(?:쓰고있|사용중)[^.!?。]{0,24}프리미엄이라서구매|(?:맘|마음)편히쓸수있는제품이라쓰고있어요|(?:선물로항상이용|집에서(?:도)?쓰지만출산선물로항상)(?:중|해요|입니다)?|(?:가격|크기|포장지)[^.!?。]{0,16}(?:색상도이쁘네요|잘산것같아요|작아서너무귀여워요)/u;
        if (contextualPraise.test(compact) || praise.test(compact)) return "auto";
        if (purchase.test(compact)) return "purchase";
        return null;
    }

    function classifyBaselineReview(score, text, hasFullReviewText) {
        const exclusion = getReviewExclusion(score, text, hasFullReviewText);
        if (exclusion === "lowScore" || exclusion === "unreadable" || exclusion === "complaint") return "excluded";
        const compact = text.replace(/\s+/gu, "");
        if (score >= 4 && /^(?:(?:너무|항상)?감사합니다(?:감사합니다|수고하세요)?[!~.^♡❤]*|(?:[👍👏❤♥♡💚][\uFE0F\u{1F3FB}-\u{1F3FF}]*[!~]*)+)$/u.test(compact)) {
            return "purchase";
        }
        const issue = getReviewIssueText(compact);
        const complaint = /수분(?:량|감)?(?:이|가|은|는)?(?:좀|조금|많이|너무)?부족|가격(?:대|이|은|도)?[^.!?。]{0,15}(?:올라|부담|비싸|차이)|향(?:이|은)?(?:너무|좀|조금)?강|종류(?:가|는)?너무많|사용(?:이|할때)?(?:좀|조금)?불편|(?:취급|재고|상품)(?:이|가)?[^.!?。]{0,9}없어|(?:작|얇|흐리|거칠)(?:아요|어요|네요|더라)|두께(?:감)?(?:은|이|는|가|음)?얇은거같|(?:조금|살짝|생각보다)얇은|(?:좀|조금|생각보다)얇긴해|품절|안나오|안뽑/u;
        if (complaint.test(issue)) return "excluded";

        // 구매 이야기에는 체감 효과나 사용 만족을 전제로 하지 않는 문구를 쓴다.
        const purchaseContext = compact.replace(/(?:아직)?(?:사용전|안써봤|써보지않았|사용해보지않았)(?:이지만|지만)/gu, "");
        const purchase = score >= 4 && !/(?:지만|근데|불만|결함|어떡|어떻게|소용없)/u.test(purchaseContext) &&
            !/(?:^|[\s.!?,。])다만/u.test(text) && hasPurchaseContext(compact);

        const confidenceText = compact
            .replace(/(?:같은베베[숲숩]이지만|애기가있는집은아니지만)/gu, " ")
            .replace(/(잘썼어요|잘사용했어요)(?:내년에도|다음에도)잘써볼/gu, "$1");
        const uncertain = /지만|근데|출시(?:되면|하면)|(?:주문|사용|구매)하게될|(?:좋|괜찮|사용하|있|없|크|작|얇|두껍|두툼하)긴(?:한데|하지만)|아직(?:안|사용전|개봉전|써보지)|안써봤|안써보고|써보고좋으면|좋(?:다고|다길래|다해서|다하여)|평(?:이|가)?좋|추천받|기대(?:돼|해|중|합)|써보겠|사용해볼|잘(?:받아볼|써볼|사용할게|쓸게)|궁금|그냥저냥|그럭저럭|무난|보통(?!배송)|나쁘지|아기(?:가|는)?곧태어|곧출산|더(?:있었|좋았)으면/u;
        if (uncertain.test(confidenceText) || /(?:^|[\s.!?,。])다만/u.test(text) ||
            (score === 3 && /쓸만|그런대로|딱히/u.test(compact))) return purchase ? "purchase" : score === 3 ? "excluded" : "review";

        const productPraise = /좋아요|좋아오|좋아효+|조아용|조아여|좋으늬ㅣ요|좋네요|좋습니다|좋으네|좋아여|좋으요|좋앙|조아요|좋슴니다|젛아요|너무좋|최고|최강|굿|짱이|만족(?:해|합|스럽|스러|이에|입니)|(?:강추|추천(?:해요|합니다))|(?:제일|젤)(?:좋|괜찮)|잘(?:쓰고|썼|사용하고|사용중|닦|맞|이용하고)|(?:맘|마음)에(?:들|듭)|(?:가격대비|가성비)(?:좋|괜찮|괜찬|최고)|(?:쓰|사용하)(?:기|기가)(?:너무|진짜|정말)?(?:편|좋)|사용할때편|편리(?:해요|합니다)|부드럽고|두툼하네요|두툼해서[^.!?。]{0,15}한장이면|휴대하기편|부드럽게(?:발리고|닦)|괜찮은제품|향기좋아서|잘씁니다|맘이편해|가격도적당|두꺼워서(?:오히려)?적게쓰|확실히두꺼워요|도톰하니괜찮|짱짱해요|깨끗해지는기분|가격이착해서|사용하기부담없|쓰기부담없|두께감(?:이)?(?:적당|좋)|두께랑양이많아|물기(?:가|도)?적당하고크기도괜찮|물기가적당하고|도톰한두께감으로한장|이만한가성비[^.!?。]{0,8}있을까요|향(?:이|도)?과하지도않고딱좋|딱히단점이없|갑갑하지않|조아용|조아여|좋아효|좋아오|개좋음|좋으늬ㅣ요|톡톡하니좋|재질(?:이)?좋|촉촉(?:해|하네요|함)|도톰(?:해요|하고좋|해서좋|한편)|든든하네요|기대이상|잘안(?:말라|찢어)|(?:패키지|포장지)(?:도|가|이|부터)?(?:더)?(?:깔끔|고급|예뻐|이뻐)/u;
        const loyalty = /(?:신생아|신상아|아기|애기|태어날|첫째)때부터[^.!?。]{0,18}(?:쭉|쭈욱|지금까지|계속)?(?:쓰|써|사용)|믿고(?:쓰|써|씁)|(?:이거|이것|이제품|이물티슈|베베숲|블루에코|여기꺼)만[^.!?。]{0,10}(?:쓰|써|씁|사용|구매|삽|찾)|(?:돌고돌아|결국)[^.!?。]{0,12}(?:베베숲|돌아)|정착(?:했|한|해|이고)|쟁(?:여|겨)(?:두|둬|놓|놨)|(?:재구매|다시(?:구매|주문)|(?:늘|항상|매번|계속|꾸준히|오랫동안|줄곧)(?:사는제품|사서쓰|사서구매해서쓰|여기(?:꺼|거)만?써|아(?:기|이)에게쓰|이걸로사용|쓰|써|씁|미리미리주문|사용|구매|주문|이용|구입))|떨어질때마다(?:구매|주문)|(?:몇|\d+)년[^.!?。]{0,12}(?:쓰|써|사용)|(?:물티슈는|역시|항상)(?:무조건)?베베숲(?:이죠|입니다|이에요|이예요|쓰|씀|인것)|베베숲(?:은|이)?사랑|(?:집이면|가정의)베베숲필수|항상있는베베숲|자주(?:써|쓰던|사용하고|사용하는제품|이용하는제품|자주구매)|자주자주구매|자주(?:사용|이용)하는제품|자주사용하고있|계속(?:믿고)?씁니다|(?:계속|오래)쓰(?:고있는데|던거라|던거여서)|(?:항상)?안심하고쓰는제품|물티슈만(?:사용|씁)|늘베베숲만애용|베베숲(?:이죵|이에여)|늘여기(?:꺼|거)(?:만)?써|항상아이에게쓰|늘쟁이고|다쓰면쟁이는|재주문입니다|재주문하렵니다|반복구매하는제품|이용해요|항상(?:이걸로|여기걸로)사용|언제나베베숲(?:과함께|입(?:니다|이다))|오래쓰고있는데다른제품|신생아때부터여기것만|어릴때부터쓰던베베숲|매번(?:삽니다|사서씁)|다른제품은이제못써|출산선물로항상이용|물티슈(?:계의에르메스|goat)|내평생에동반자로|(?:한달|한달동안)사용잘하고|(?:반복구매|재주문)하는제품|재주문입니다|(?:이거|이것|이제품)만\d+번째|(?:아이|애들)(?:들)?어릴때부터쓰던|(?:우리집|집에)없어서는안될생필품|베베숲(?:물티슈)?만(?:주문|이용|사용|씁|써)|다쓰면쟁이|기존에썼는데좋아서|첫째둘째모두베베숲|출산선물로항상이용|언제나베베숲(?:과함께|입(?:니다|이다))|물티슈는(?:항상)?베베숲(?:이죵|이좋죠|입니|이예|이에여)?[!~♡]+/u;
        const deliveryOrPurchase = /(?:배송|발송)(?:이|도)?(?:아주|정말|진짜|넘|너무|엄청|진짜엄청)?(?:빠르|빨라|빨랐)|빠른(?:배송|발송)|당일배송(?:및할인)?에놀랐|(?:배송|상품)?잘받았|(?:착한|좋은)가격(?:에|으로)(?:잘)?(?:샀|구매)|좋은가격으로구매잘|저렴하게샀어요|저렴한가격에(?:잘)?(?:샀|구매)|(?:싸게|저렴하게)잘(?:샀|산|구매)|빠른재송|(?:정말|진짜)?빠르게도착|깔끔하게배송(?:됐|되었)|행사해서정말저렴하게샀|정말저렴하게샀|저렴한가격에구입|저렴히잘구매|(?:양도많고)?가격도적당|저렴하?고배송도빠르|정말빠르게도착|배송(?:이|도)?(?:진짜|엄청)?빠릅니다|깔끔하게배송되었|좋은가격(?:이|에|으로)구매잘|구매잘했|저렴한가격에구입|저렴히잘구매|(?:양도많고)?가격도적당|저렴하게잘삿|싸게나왔길래미리사|가격대비성능및세정력좋/u;

        if (score === 3) return exclusion === null &&
            (hasThreeStarPraise(compact) || productPraise.test(compact)) ? "auto" : "excluded";
        if (productPraise.test(compact) || loyalty.test(compact) || deliveryOrPurchase.test(compact)) return "auto";
        return purchase ? "purchase" : "review";
    }

    async function collectCurrentReviews(category) {
        const candidates = new Map();
        const visited = new Set();
        let pages = 0, checked = 0, complete = false;
        let info = findReviewTableInfo();
        if (!info.rows.length) return { candidates, pages, checked, complete };
        let pager = getReviewPager(info);
        if (pager?.first) {
            if (!await advanceReviewPage(info, { next: pager.first })) throw new Error("검색 결과 첫 페이지를 열지 못했습니다.");
            info = findReviewTableInfo();
            pager = getReviewPager(info);
        }
        const startsAtFirst = !pager || pager.current === 1;
        while (info.rows.length) {
            const key = getVisibleReviewPageKey(info);
            if (!key || visited.has(key)) break;
            visited.add(key);
            checked += await visitReviewPage(info, (row, checkbox) => {
                if (!/^\d{8,20}$/u.test(row.reviewNo) || ![3, 4, 5].includes(row.score) || row.isAnswered ||
                    row.isReplyRegistered || !row.replyStatusKnown || !row.isNormalDisplay || row.isHidden ||
                    !checkbox || checkbox.disabled || classifyProductCategory(row.prodName, row.optionInfo) !== category) return;
                const text = normalizeReviewedText(row.reviewText || "");
                const decision = category === "WIPES" && isBebesupCommonAccessory(row.prodName) ?
                    classifyCommonAccessoryReview(row.score, text, row.hasFullReviewText) :
                    classifyFirstPassReview(row.score, text, row.hasFullReviewText);
                if (decision === "excluded") return;
                candidates.set(row.reviewNo, {
                    score: row.score, category, text, product: row.prodName,
                    recommended: decision === "auto" || decision === "purchase",
                    automatic: decision === "auto" || decision === "purchase",
                    replyKind: decision === "purchase" ? "purchase" : "praise"
                });
            }, "current-review");
            pages++;
            runBtn.innerText = `⏳ ${pages}페이지 · ${checked}건 검수 중`;
            pager = getReviewPager(info);
            if (!pager) break;
            if (!pager.next) {
                complete = startsAtFirst;
                break;
            }
            if (!await advanceReviewPage(info, pager)) break;
            info = findReviewTableInfo();
        }
        return { candidates, pages, checked, complete };
    }

    function selectCurrentReviewedList(category, report) {
        return new Promise(resolve => {
            const add = (parent, tag, text) => {
                const element = document.createElement(tag);
                if (text) element.textContent = text;
                parent.appendChild(element);
                return element;
            };
            const overlay = add(document.body, "div");
            overlay.id = "bebesup-current-review-dialog";
            overlay.setAttribute("role", "dialog");
            overlay.setAttribute("aria-modal", "true");
            overlay.setAttribute("aria-label", "현재 검색 리뷰 검수");
            overlay.style.cssText = "position:fixed;inset:0;z-index:2147483646;background:#0008;display:grid;place-items:center;";
            const box = add(overlay, "section");
            box.style.cssText = "width:min(840px,94vw);max-height:88vh;background:white;border-radius:12px;padding:20px;display:grid;gap:12px;color:#17212b;font:14px/1.5 sans-serif;";
            add(box, "h2", `현재 검색 리뷰 검수 · ${getCategoryLabel(category)}`);
            const recommended = [...report.candidates.values()].filter(row => row.recommended).length;
            const scope = report.usedUnansweredFilter ? "답글 미등록 검색" : "현재 검색에서 미답변만 선별";
            add(box, "p", `${scope} · ${report.pages}페이지 ${report.checked}건 확인 · 추천 ${recommended}건 · 직접 검토 ${report.candidates.size - recommended}건`);
            if (report.batchSummary) add(box, "p", report.batchSummary);
            if (!report.complete) add(box, "p", "페이지를 끝까지 확인하지 못했습니다. 화면에 나온 후보만 승인할 수 있습니다.");
            const controls = add(box, "div");
            controls.style.cssText = "display:flex;gap:10px;flex-wrap:wrap;align-items:center";
            const chooseRecommended = add(controls, "button", "추천 후보 선택");
            const clear = add(controls, "button", "선택 해제");
            const list = add(box, "div");
            list.style.cssText = "overflow:auto;max-height:52vh;border-top:1px solid #dbe4dd";
            const footer = add(box, "div");
            footer.style.cssText = "display:flex;justify-content:flex-end;gap:12px;align-items:center";
            const approve = add(footer, "button");
            const cancel = add(footer, "button", "닫기");
            const selected = new Map();
            const checkboxes = [];
            const renderCount = () => {
                approve.textContent = `${selected.size}건 검수 완료`;
                approve.disabled = selected.size === 0;
            };
            for (const [number, item] of [...report.candidates].sort((a, b) => Number(b[1].recommended) - Number(a[1].recommended))) {
                const row = add(list, "label");
                row.style.cssText = "display:grid;grid-template-columns:auto 1fr;gap:10px;padding:10px;border-bottom:1px solid #e8ecea;cursor:pointer";
                const checkbox = add(row, "input");
                checkbox.type = "checkbox";
                const copy = add(row, "div");
                add(copy, "strong", `${item.score}점 · ${item.product} · ${item.recommended ? "추천" : "직접 검토"}`);
                add(copy, "p", item.text).style.cssText = "margin:4px 0;white-space:pre-wrap;overflow-wrap:anywhere";
                const update = () => {
                    if (checkbox.checked) selected.set(number, { score: item.score, category: item.category, text: item.text });
                    else selected.delete(number);
                };
                checkbox.onchange = () => { update(); renderCount(); };
                checkboxes.push({ checkbox, recommended: item.recommended, update });
            }
            chooseRecommended.disabled = recommended === 0;
            chooseRecommended.onclick = () => {
                for (const item of checkboxes) {
                    if (item.recommended) item.checkbox.checked = true;
                    item.update();
                }
                renderCount();
            };
            clear.onclick = () => {
                for (const item of checkboxes) {
                    item.checkbox.checked = false;
                    item.update();
                }
                renderCount();
            };
            const finish = value => {
                overlay.remove();
                resolve(value);
            };
            cancel.onclick = () => finish(null);
            approve.onclick = () => { if (selected.size) finish(selected); };
            overlay.onkeydown = event => { if (event.key === "Escape") finish(null); };
            renderCount();
            cancel.focus();
        });
    }

    async function reviewCurrentSearch(category, existingReport = null) {
        if (preparingReply || isAutoLoopRunning || loadingReviewedFile) return;
        preparingReply = true;
        catSelect.disabled = true;
        modeSelect.disabled = true;
        analyzeBtn.disabled = true;
        runBtn.innerText = "⏳ 현재 검색 리뷰 읽는 중";
        let approved = null;
        try {
            let report = existingReport;
            if (!report) {
                const searchDoc = findReviewTableInfo().doc;
                const usedUnansweredFilter = await prepareUnansweredReviewSearch(searchDoc);
                report = { ...await collectCurrentReviews(category), usedUnansweredFilter };
            }
            if (!report.candidates.size) {
                alert(`[${getCategoryLabel(category)}] ${report.checked}건을 읽었으나, 이 범위에서 검수할 미답변 후보를 찾지 못했습니다.${report.complete ? "" : "\n검색 결과 전체를 확인하지 못했습니다."}`);
                return;
            }
            approved = await selectCurrentReviewedList(category, report);
            if (!approved?.size) return;
            reviewedReviews = new Map([...(reviewedReviews || []), ...approved]);
            try {
                await rememberReviewedList(reviewedReviews);
                rememberedReviewedList = true;
            } catch (error) {
                rememberedReviewedList = false;
                console.warn("[베베숲 AI] 현재 검수 목록 저장 실패", error);
            }
            showReviewedListState();
            alert(`현재 검색에서 ${approved.size}건을 검수 목록에 추가했습니다. 등록하려면 [자동 등록 시작]을 누르세요.`);
        } catch (error) {
            alert(`현재 검색 리뷰 검수를 중단했습니다. ${error.message}`);
            return;
        } finally {
            preparingReply = false;
            catSelect.disabled = false;
            modeSelect.disabled = false;
            analyzeBtn.disabled = false;
            runBtn.innerText = getIdleRunBtnText();
        }
    }

    const noReviewsMessage = "리뷰 목록을 찾지 못했습니다. 스마트스토어에서 리뷰를 검색해 주세요.";
    const reviewSkipLabels = {
        category: "상품군 불일치", display: "전시 상태 미확인", replyStatus: "답글 상태 미확인",
        score: "평점 불일치", textUnavailable: "원문 미확인", textChanged: "검수 후 본문 변경", selection: "선택 불가"
    };

    const statusMessages = {
        WAIT: noReviewsMessage,
        ALREADY_ANSWERED_WARN: "스마트스토어에서 이미 작성된 답글이 있다고 알려왔습니다. 목록을 조회한 뒤 답글 여부를 확인해 주세요.",
        REVIEWED_LIST_REQUIRED: "자동 등록하려면 검수 목록을 먼저 불러오세요.",
        PAGE_REPEAT: "같은 리뷰 페이지가 다시 표시되어 탐색을 중단했습니다.",
        PAGE_CHANGE_FAILED: "다음 페이지의 리뷰가 표시되는지 확인하지 못했습니다.",
        SELECTION_FAILED: "답글 대상 리뷰 전체를 선택하지 못해 작성창을 열지 않았습니다.",
        NO_BUTTON: "스마트스토어의 답글작성 버튼을 찾지 못했습니다.",
        NO_REPLY_FIELD: "일괄 답글 창의 두 번째 입력칸을 확인하지 못했습니다.",
        REVIEW_NUMBER_MISMATCH: "선택한 리뷰와 답글 창에 표시된 리뷰 글번호가 일치하지 않아 중단했습니다.",
        NO_SUBMIT_BUTTON: "답글 작성 창에서 [등록] 버튼을 찾지 못해 안전 중단했습니다.",
        SUBMIT_NOT_CLOSED: "답글 [등록] 클릭 후 창이 닫히지 않아 안전 중단했습니다. 화면을 확인해 주세요.",
        PAGER_UNCONFIRMED: "다음 페이지 버튼을 확인하지 못해 전체 탐색을 마치지 못했습니다."
    };

    async function runAutoLoop(category, reviewedList = reviewedReviews, session = null) {
        if (!reviewedList?.size) {
            alert(statusMessages.REVIEWED_LIST_REQUIRED);
            return;
        }
        isAutoLoopRunning = true;
        preparingReply = true;
        const processedReviewNos = new Set();
        if (session) session.lastSearch = null;
        const reviewedTotal = reviewedList ? [...reviewedList.values()].filter(item => item.category === category).length : 0;
        let totalSuccess = 0;
        let recheckedAfterSearch = false;
        let retriedPreparation = false;
        const retryablePreparationStatuses = new Set(["WAIT", "PAGE_REPEAT", "PAGE_CHANGE_FAILED", "SELECTION_FAILED", "NO_BUTTON"]);

        panel.style.border = "2px solid #d32f2f";
        runBtn.style.background = "#d32f2f";
        runBtn.innerText = "⏹ 자동실행 중지 (누적 0건)";
        catSelect.disabled = true;
        modeSelect.disabled = true;
        analyzeBtn.disabled = true;

        try {
            let startInfo = findReviewTableInfo();
            const searchDoc = startInfo.doc;
            runBtn.innerText = "⏳ 답글 미등록 검색 중";
            let { filtered: usedUnansweredFilter } = await refreshBatchReviewSearch(searchDoc);
            startInfo = findReviewTableInfo();
            if (!isAutoLoopRunning) return;
            const startPager = startInfo.rows.length ? getReviewPager(startInfo) : null;
            if (startPager?.first && !await advanceReviewPage(startInfo, { next: startPager.first })) {
                throw new Error("첫 페이지로 이동하지 못했습니다.");
            }
            while (isAutoLoopRunning) {
                const result = await findAndPrepareReplyBatch(category, {
                    autoSubmit: true,
                    processedReviewNos,
                    reviewedList,
                    shouldStop: () => !isAutoLoopRunning
                });

                if (result.status === "REGISTERED" || result.status === "REGISTRATION_UNCONFIRMED") {
                    totalSuccess += result.count;
                }
                if (result.status === "STOPPED" || !isAutoLoopRunning) {
                    alert(`⏹ 자동 실행이 중지되었습니다.\n(현재까지 총 ${totalSuccess}건 답글 등록 완료)`);
                    return;
                }

                if (result.status === "REGISTERED") {
                    runBtn.innerText = `⏳ ${result.count}건 등록 확인 · 미답변 목록 다시 조회 중`;
                    const nextSearch = await refreshBatchReviewSearch(searchDoc);
                    if (!nextSearch.refreshed) {
                        alert(`이번 실행에서 ${totalSuccess}건의 답글 등록을 확인했습니다.\n목록을 다시 조회하지 못해 다음 배치를 중단했습니다.`);
                        return;
                    }
                    usedUnansweredFilter = nextSearch.filtered;
                    if (session) session.lastSearch = nextSearch;
                    recheckedAfterSearch = true;
                    retriedPreparation = false;
                    if (!isAutoLoopRunning) return;
                }

                if (processedReviewNos.size === reviewedTotal &&
                    (result.status === "REGISTERED" || result.status === "EMPTY" || result.status === "PAGER_UNCONFIRMED")) {
                    if (!session) alert(`등록 대상 ${reviewedTotal}건 확인 완료\n이번 실행 등록 확인 ${totalSuccess}건 · 기존 등록 ${reviewedTotal - totalSuccess}건`);
                    return "COMPLETE";
                }
                if (result.status === "REGISTERED") {
                    runBtn.innerText = `⏹ 현재 미답변에서 다음 배치 찾는 중 (누적 ${totalSuccess}건)`;
                    continue;
                }

                if (result.status === "REGISTRATION_UNCONFIRMED") {
                    const details = result.verification;
                    const message = details.restoreFailed ? "기존 검색 조건을 복원하지 못했습니다." : "답글 등록 상태를 모두 확인하지 못했습니다.";
                    alert(`⚠️ ${message} 자동 실행을 중단했습니다.\n이번 배치 ${result.selectedCount}건 중 등록 확인 ${result.count}건\n목록에 미표시 ${details.missing}건 · 미답변 표시 ${details.unanswered}건 · 상태 미확인 ${details.unknownStatus}건\n누적 등록 확인 ${totalSuccess}건\n재실행 전에 스마트스토어 목록의 답글 여부를 확인해 주세요.`);
                    return;
                }

                const duplicateWarning = result.status === "ALREADY_ANSWERED_WARN";
                const canRetryPreparation = totalSuccess > 0 && retryablePreparationStatuses.has(result.status);
                if (!retriedPreparation && (duplicateWarning || canRetryPreparation)) {
                    retriedPreparation = true;
                    runBtn.innerText = `⏳ 목록을 다시 조회해 다음 배치 준비 중 (등록 확인 ${totalSuccess}건)`;
                    const nextSearch = await refreshBatchReviewSearch(result.reviewInfo?.doc || searchDoc);
                    if (nextSearch.refreshed) {
                        usedUnansweredFilter = nextSearch.filtered;
                        continue;
                    }
                }

                if (result.status === "EMPTY" || result.status === "PAGER_UNCONFIRMED") {
                    if (totalSuccess > 0 && !recheckedAfterSearch) {
                        recheckedAfterSearch = true;
                        runBtn.innerText = `⏳ 남은 미답변 리뷰 최종 확인 중... (누적 ${totalSuccess}건)`;
                        const nextSearch = await refreshBatchReviewSearch(result.reviewInfo?.doc || searchDoc);
                        if (nextSearch.refreshed) {
                            usedUnansweredFilter = nextSearch.filtered;
                            continue;
                        }
                    }

                    if (reviewedList) {
                        const pagerReason = result.status === "PAGER_UNCONFIRMED" ? "\n다음 페이지 버튼을 확인하지 못했습니다." : "";
                        const remaining = reviewedTotal - processedReviewNos.size;
                        const pendingInSearch = [...result.seenReviewedNos].filter(number => !processedReviewNos.has(number)).length;
                        const notSeen = Math.max(0, remaining - pendingInSearch);
                        const skipCounts = new Map();
                        for (const [number, reason] of result.skippedReviewed) {
                            if (processedReviewNos.has(number)) continue;
                            skipCounts.set(reason, (skipCounts.get(reason) || 0) + 1);
                        }
                        const reasons = [...skipCounts].map(([reason, count]) => `${reviewSkipLabels[reason]} ${count}건`).join(" · ");
                        const scopeHint = notSeen ? (usedUnansweredFilter ?
                            "\n미등록 검색에 없는 건에는 이미 등록된 리뷰나 현재 날짜·상품 조건 밖의 리뷰가 포함될 수 있습니다." :
                            "\n검색 기간과 상품 필터를 확인해 주세요. 미등록 필터를 찾지 못해 화면에서 답글 상태를 다시 확인했습니다.") : "";
                        const summary = `검수 목록 ${reviewedTotal}건 중 이번 실행 등록 확인 ${totalSuccess}건\n기존 등록 ${processedReviewNos.size - totalSuccess}건\n마지막 탐색 ${result.checkedPages}페이지 · 검색 결과 ${result.checkedReviews}건\n미확인 ${remaining}건 중 이번 검색에서 확인되지 않은 리뷰 ${notSeen}건 · 검색에 있었지만 처리하지 못한 리뷰 ${pendingInSearch}건${reasons ? "\n처리하지 못한 사유 — " + reasons : ""}${pagerReason}${scopeHint}`;
                        if (session && (remaining > 0 || pagerReason)) alert(summary);
                        else if (!session) alert(summary);
                        return "COMPLETE";
                    } else if (result.status === "PAGER_UNCONFIRMED") {
                        alert(`⚠️ ${statusMessages.PAGER_UNCONFIRMED}\n마지막 탐색에서 ${result.checkedPages}페이지, ${result.checkedReviews}건 확인\n누적 등록 확인 ${totalSuccess}건`);
                    } else if (totalSuccess > 0) {
                        alert(`🎉 [베베숲 AI] [${getCategoryLabel(category)}] 자동 답글 등록 완료!\n\n총 ${totalSuccess}건의 선별 리뷰에 답글이 등록되었습니다.\n(1~2점 및 불만/비노출 리뷰는 안전하게 제외되었습니다.)`);
                    } else {
                        alert(`${result.checkedPages}페이지에서 ${result.checkedReviews}건을 검사했습니다. 마지막 페이지까지 답글 작성 가능한 리뷰가 없습니다.`);
                    }
                    return;
                }

                const retryNote = retriedPreparation ? "\n목록 재조회 후에도 다음 배치를 시작하지 못했습니다." : "";
                alert(`⚠️ 자동 실행을 중단했습니다. (누적 등록 확인 ${totalSuccess}건)\n\n사유: ${statusMessages[result.status] || result.status}${retryNote}`);
                return;
            }
        } catch (error) {
            alert(`⚠️ 자동 실행 중 오류가 발생했습니다 (누적 ${totalSuccess}건 완료): ${error.message}`);
        } finally {
            if (session) {
                session.registered += totalSuccess;
                for (const number of processedReviewNos) session.completed.add(number);
            }
            isAutoLoopRunning = false;
            preparingReply = false;
            panel.style.border = "2px solid #00b050";
            runBtn.style.background = "#00b050";
            runBtn.innerText = getIdleRunBtnText();
            catSelect.disabled = false;
            modeSelect.disabled = false;
            analyzeBtn.disabled = false;
        }
    }

    async function readLatestUnansweredCandidates(category, priorSearch = null) {
        preparingReply = true;
        catSelect.disabled = true;
        modeSelect.disabled = true;
        analyzeBtn.disabled = true;
        runBtn.innerText = "⏳ 현재 미등록 리뷰 다시 읽는 중";
        try {
            const doc = findReviewTableInfo().doc;
            const usedUnansweredFilter = priorSearch?.refreshed ? priorSearch.filtered : await prepareUnansweredReviewSearch(doc);
            return { ...await collectCurrentReviews(category), usedUnansweredFilter };
        } catch (error) {
            alert(`현재 미등록 리뷰를 읽지 못해 중단했습니다. ${error.message}`);
            return null;
        } finally {
            preparingReply = false;
            catSelect.disabled = false;
            modeSelect.disabled = false;
            analyzeBtn.disabled = false;
            runBtn.innerText = getIdleRunBtnText();
        }
    }

    async function startAutomaticReplySearch(category) {
        const session = { registered: 0, completed: new Set(), lastSearch: null };
        const attempted = new Set();

        while (true) {
            const report = await readLatestUnansweredCandidates(category, session.lastSearch);
            session.lastSearch = null;
            if (!report) return;
            const automatic = new Map();
            const pending = new Map();
            for (const [number, row] of report.candidates) {
                if (attempted.has(number) || session.completed.has(number)) continue;
                if (row.automatic) {
                    automatic.set(number, row);
                    continue;
                }
                const approved = reviewedReviews?.get(number);
                if (approved?.category === category && approved.score === row.score &&
                    (approved.text === row.text || (approved.fingerprint && approved.fingerprint === await getReviewedFingerprint(row.text)))) {
                    automatic.set(number, approved);
                } else {
                    pending.set(number, row);
                }
            }

            if (automatic.size) {
                for (const number of automatic.keys()) attempted.add(number);
                if (await runAutoLoop(category, automatic, session) !== "COMPLETE") return;
                continue;
            }

            const batchSummary = `이번 실행 등록 확인 ${session.registered}건 · 새로 조회한 미답변 중 검토 필요 ${pending.size}건`;
            if (pending.size) {
                await reviewCurrentSearch(category, { ...report, candidates: pending, batchSummary });
            } else {
                alert(`[${getCategoryLabel(category)}] ${batchSummary}\n${report.pages}페이지 ${report.checked}건을 다시 확인했습니다.${report.complete ? "" : "\n검색 결과 전체를 확인하지 못했습니다."}`);
            }
            return;
        }
    }

    runBtn.onclick = async () => {
        if (isAutoLoopRunning) {
            isAutoLoopRunning = false;
            runBtn.innerText = "⏳ 현재 배치 후 중지 중...";
            return;
        }
        if (preparingReply || loadingReviewedFile || findReplyModalInfo(document)) return;

        const category = catSelect.value;
        const mode = modeSelect.value;
        if (mode === "IMPORT_REVIEWED") {
            reviewedFile.click();
            return;
        }
        if (mode === "REVIEW_CURRENT") {
            await reviewCurrentSearch(category);
            return;
        }
        if (mode === "AUTO_ALL") {
            await startAutomaticReplySearch(category);
            return;
        }

        // MANUAL_DRAFT 모드 (등록 안 누르고 문구 입력까지만 테스트)
        preparingReply = true;
        runBtn.disabled = true;
        runBtn.innerText = "⏳ 리뷰 선별 중...";
        try {
            const result = await findAndPrepareReplyBatch(category, { autoSubmit: false });
            if (result.status === "READY") {
                runBtn.innerText = `답글 ${result.count}건 미리보기 · 미등록`;
                return;
            }

            runBtn.innerText = getIdleRunBtnText();
            if (result.status === "EMPTY") {
                alert(`${result.checkedPages}페이지에서 ${result.checkedReviews}건을 검사했습니다. 마지막 페이지까지 답글 작성 가능한 리뷰가 없습니다.`);
                return;
            }
            if (result.status === "PAGER_UNCONFIRMED") {
                alert(`${result.checkedPages}페이지에서 ${result.checkedReviews}건을 검사했지만 작성 대상이 없었습니다. 다음 페이지 버튼을 확인하지 못했습니다.`);
                return;
            }
            alert(statusMessages[result.status] || "답글 작성창을 준비하지 못했습니다.");
        } catch (error) {
            runBtn.innerText = getIdleRunBtnText();
            alert(`답글 작성 준비 중 오류가 발생했습니다: ${error.message}`);
        } finally {
            preparingReply = false;
            runBtn.disabled = false;
        }
    };
})();
